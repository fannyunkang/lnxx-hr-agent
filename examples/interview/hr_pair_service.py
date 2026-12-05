"""Local interview API adapter for the HR skill's paired evaluator."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from threading import Lock,Thread
import time
from urllib.request import ProxyHandler,build_opener
from uuid import uuid4

ROOT=Path(__file__).resolve().parent
HR=ROOT.parents[1]
RUNS=ROOT/"hr-run/pairs"
GATE=Lock()
sys.path.insert(0,str(HR/".agents/skills/hr-agent-eval/scripts"))
from pair_verdict import business_verdict


def ready():
    http=build_opener(ProxyHandler({}))
    try:
        for url in ("http://127.0.0.1:18583/health","http://127.0.0.1:18582/health",
                    "http://127.0.0.1:18581/actuator/health"):
            with http.open(url,timeout=2) as res:
                if res.status!=200: return False
        return True
    except OSError: return False


def worker(folder,suite,repeats):
    try:
        env=dict(os.environ,PYTHONUTF8="1",PYTHONDONTWRITEBYTECODE="1",
                 INTERVIEW_KNOWLEDGE_SOURCE=str(HR/"backend/src/main/java/com/lnxx/hr/rag/KnowledgeService.java"))
        if not ready():
            with (ROOT/"hr-run/pair-start.log").open("a",encoding="utf8") as log:
                stack=subprocess.Popen([sys.executable,ROOT/"hr-run/check_local.py","pair-stack"],cwd=ROOT,
                    env=env,stdout=log,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
            for _ in range(100):
                if ready():break
                if stack.poll() is not None:raise RuntimeError("本机推理或 HR 实例启动失败，请查看 hr-run/pair-start.log")
                time.sleep(1)
            else:raise RuntimeError("等待本机推理或 HR 实例超时")
        with (folder/"console.log").open("w",encoding="utf8") as log:
            subprocess.run([HR/"agent-service/.venv/Scripts/python.exe",HR/".agents/skills/hr-agent-eval/scripts/compare_pair.py",
                "--suite",suite,"--repeats",str(repeats),"--out",folder],env=env,cwd=ROOT,stdout=log,
                stderr=subprocess.STDOUT,check=True,timeout=240+repeats*500)
    except Exception as exc:
        msg=str(exc)
        if isinstance(exc,subprocess.CalledProcessError):
            lines=(folder/"console.log").read_text(encoding="utf8",errors="replace").splitlines()
            msg=lines[-1] if lines else "同题对照执行器异常退出"
        (folder/"error.txt").write_text(msg[:350],encoding="utf8")
    finally:GATE.release()


def start(suite,repeats):
    if suite not in ("leave","payroll","memory") or type(repeats)!=int or repeats not in (1,3):
        raise ValueError("无效的对照场景或重复次数")
    if not GATE.acquire(blocking=False):raise BlockingIOError("已有同题对照运行中")
    try:
        folder=RUNS/uuid4().hex
        folder.mkdir(parents=True)
        (folder/"request.json").write_text(json.dumps(dict(suite=suite,repeats=repeats)),encoding="utf8")
        Thread(target=worker,args=(folder,suite,repeats),daemon=True).start()
        return {"id":folder.name}
    except Exception:
        GATE.release()
        raise


def status(run_id):
    if not re.fullmatch("[0-9a-f]{32}",run_id) or not (RUNS/run_id).is_dir():raise KeyError(run_id)
    folder=RUNS/run_id
    file=folder/"pair.json"
    data=json.loads(file.read_text(encoding="utf8")) if file.exists() else dict(phase="starting",rows=[])
    for row in data["rows"]:
        if "business" not in row:row["business"]=business_verdict(row)
    if (folder/"error.txt").exists():data.update(phase="error",message=(folder/"error.txt").read_text(encoding="utf8"))
    return dict(data,id=run_id)


def history():
    result=[]
    for p in sorted(RUNS.glob("*/pair.json"),key=lambda f:f.stat().st_mtime,reverse=True):
        data=status(p.parent.name)
        if data["phase"]=="done":
            result.append(dict(id=data["id"], suite=data["suite"], repeats=data["repeats"],
                               startedAt=data.get("startedAt", "")))
    return sorted(result, key=lambda item: item["startedAt"], reverse=True)[:20]
