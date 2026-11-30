"""Run the repository HTTP evaluator against isolated H2 and Python services on this workstation."""
import os
from pathlib import Path
import subprocess
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[3]
WORK = Path(__file__).resolve().parent
BASE = "http://127.0.0.1:18481"
AGENT = "http://127.0.0.1:18482"
PYTHON = ROOT / "agent-service/.venv/Scripts/python.exe"
PAIR = sys.argv[1:] == ["pair-stack"]
if PAIR:
    BASE, AGENT = "http://127.0.0.1:18581", "http://127.0.0.1:18582"
    WORK = WORK / "pair-stack"
    WORK.mkdir(exist_ok=True)


def run():
    xml = next((ROOT / "backend/target/surefire-reports").glob("TEST-*.xml"))
    props = {p.get("name"): p.get("value") for p in ET.parse(xml).findall(".//property")}
    cp = [p for p in props["java.class.path"].split(";") if not p.endswith("test-classes")]
    source = os.environ.get("INTERVIEW_KNOWLEDGE_SOURCE")
    if source:
        classes = WORK / "compiled"
        classes.mkdir(exist_ok=True)
        args = ["-encoding", "UTF-8", "-cp", ";".join(cp), "-d", str(classes), source]
        (WORK/"compiler.args").write_text("\n".join('"'+a.replace(chr(92), "/")+'"' for a in args), encoding="utf8")
        subprocess.run([Path(props["java.home"])/"bin/javac.exe", "@compiler.args"], cwd=WORK, check=True)
        cp.insert(0, str(classes))
    classpath = ";".join(cp).replace(chr(92), "/")
    (WORK / "java.args").write_text(f'-cp\n"{classpath}"\ncom.lnxx.hr.HrAgentApplication\n', encoding="utf8")
    env = dict(os.environ, NO_PROXY="localhost,127.0.0.1", PYTHONDONTWRITEBYTECODE="1",
               PYTHONIOENCODING="utf-8", HR_AGENT_REDIS_ENABLED="false", HR_AGENT_TOOL_TRANSPORT="http",
               HR_AGENT_BACKEND_BASE_URL=BASE, AGENT_RUNTIME="python", AGENT_BASE_URL=AGENT,
               SPRING_PROFILES_ACTIVE="local", SERVER_PORT="18481", SERVER_ADDRESS="127.0.0.1",
               DB_URL="jdbc:h2:mem:interview;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
               SPRING_DATA_REDIS_TIMEOUT="100ms", SPRING_DATA_REDIS_CONNECT_TIMEOUT="100ms")
    commands = {
        "agent": [PYTHON, "-m", "uvicorn", "hr_agent.main:app", "--app-dir", ROOT/"agent-service/src", "--host", "127.0.0.1", "--port", "18582" if PAIR else "18482"],
        "java": [Path(props["java.home"])/"bin/java.exe", "@java.args"],
    }
    if PAIR:
        import json
        models = Path(os.environ.get("OLLAMA_MODELS",str(Path.home()/".ollama/models")))
        manifest = json.loads((models/"manifests/registry.ollama.ai/library/qwen3/1.7b").read_text())
        layer = next(l for l in manifest["layers"] if l["mediaType"].endswith(".model"))
        model = models/"blobs"/layer["digest"].replace(":","-")
        env.update(SERVER_PORT="18581", AGENT_MODELS="demo-rule-agent,qwen3:1.7b",
                   HR_AGENT_MODEL_OPTIONS="demo-rule-agent,qwen3:1.7b", AGENT_TIMEOUT_SECONDS="110",
                   HR_AGENT_RUN_TIMEOUT_SECONDS="95", HR_AGENT_MODEL_TIMEOUT_SECONDS="50",
                   HR_AGENT_QWEN_BASE_URL="http://127.0.0.1:18583/v1",HR_AGENT_QWEN_API_KEY="local-demo")
        commands["model"] = [os.environ.get("LLAMA_SERVER_EXE","llama-server"),"-m",model,"--host","127.0.0.1",
                             "--port","18583","--alias","qwen3:1.7b","-c","8192","-np","1","-t","6",
                             "--reasoning","off","--jinja","--temp","0","-n","512"]
    processes = []
    try:
        for name, command in commands.items():
            with (WORK / f"{name}.log").open("w") as log:
                processes.append(subprocess.Popen(command, cwd=WORK, env=env, stdout=log, stderr=subprocess.STDOUT))
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for url in [AGENT+"/health", BASE+"/api/auth/login"]:
            for _ in range(100):
                if any(p.poll() is not None for p in processes):
                    raise RuntimeError("Check agent.log and java.log")
                try:
                    with opener.open(url, timeout=2):
                        break
                except urllib.error.HTTPError:
                    break
                except OSError:
                    time.sleep(.5)
            else:
                raise RuntimeError(f"Startup timed out for {url}")
        bridge = "import sys;from pathlib import Path;sys.path.insert(0,sys.argv.pop(1));import run_agent_eval as r;r.REPORTS=Path(sys.argv.pop(1));sys.exit(r.main())"
        for suite in sys.argv[1:] or ["core", "generated_700"]:
            if suite=="pair-stack":
                while all(p.poll() is None for p in processes): time.sleep(2)
                raise RuntimeError("A comparison service exited")
            if suite=="serve":
                console=ROOT/".agents/skills/hr-agent-eval/scripts/serve.py"
                subprocess.run([PYTHON,"-u",console,"--base-url",BASE],cwd=WORK,env=env,check=True)
                continue
            if suite in ("business","business-payroll","business-leave","module-core","module-700"):
                names={"module-700":"generated_700","module-core":"core"}
                cmd=[PYTHON,ROOT/".agents/skills/hr-agent-eval/scripts/run_suite.py","--suite",names.get(suite,"business"),"--base-url",BASE]
                if suite.startswith("business-"): cmd+=["--module",suite.split("-")[1]]
                with (WORK/(suite+".log")).open("w",encoding="utf8") as log:
                    res=subprocess.run(cmd,cwd=WORK,env=env,stdout=log,stderr=subprocess.STDOUT)
                archive=Path((WORK/(suite+".log")).read_text(encoding="utf8").splitlines()[0])
                import json
                from shutil import copyfile
                payload=json.loads((archive/"latest.json").read_text(encoding="utf8"))
                (WORK/suite).mkdir(exist_ok=True)
                for fname in ["latest.json","manifest.json","progress.jsonl"]:
                    copyfile(archive/fname,WORK/suite/fname)
                print(suite,res.returncode,payload["summary"]["passed"],payload["summary"]["total"],flush=True)
                continue
            if suite == "verify-skill":
                wrapper = ROOT / ".agents/skills/hr-agent-eval/scripts/run_suite.py"
                with (WORK/"skill-run.log").open("w", encoding="utf8") as log:
                    result = subprocess.run([PYTHON, wrapper, "--suite", "core", "--base-url", BASE],
                                            cwd=WORK, env=env, stdout=log, stderr=subprocess.STDOUT)
                lines = (WORK/"skill-run.log").read_text(encoding="utf8").splitlines()
                import json
                out = Path(lines[0])
                summary = json.loads((out/"latest.json").read_text(encoding="utf8"))["summary"]
                assert (out/"manifest.json").exists() and summary["total"] == 53
                assert result.returncode == (1 if summary["failed"] else 0)
                print("Verified installed skill:", out, summary["passed"], flush=True)
                continue
            args = []
            if suite.startswith("core"):
                for dataset in sorted((ROOT/"evals/datasets").glob("*.jsonl")):
                    args.extend(["--dataset", dataset.stem])
            with (WORK / f"{suite}.log").open("w") as log:
                result = subprocess.run([PYTHON, "-c", bridge, str(ROOT/"evals/runners"), str(WORK/suite), "--base-url", BASE, *args], cwd=WORK, env=env, stdout=log, stderr=subprocess.STDOUT)
            if not (WORK/suite/"latest.json").is_file():
                raise RuntimeError(f"Check {suite}.log, exit {result.returncode}")
            print(suite, result.returncode, flush=True)
    finally:
        for proc in processes:
            proc.terminate()
        for proc in processes:
            proc.wait()

if __name__ == "__main__":
    run()
