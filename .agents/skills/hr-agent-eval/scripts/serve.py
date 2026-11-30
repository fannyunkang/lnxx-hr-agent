"""Run the interview workbench on loopback and stream progress from the existing eval runner."""
import argparse
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
from threading import Lock,Thread
from urllib.parse import urlsplit

from build_view import project_report
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
sys.path.insert(0,str(ROOT/"evals/runners"))
from business_modules import MODULES

class JobStore:
    def __init__(self,backend):
        self.backend=backend
        self.lock=Lock()
        self.job={"state":"idle"}

    def start(self,suite,module):
        with self.lock:
            if self.job["state"]=="running": return False
            self.job={"state":"running","suite":suite,"module":module,"archive":""}
        Thread(target=self.run,args=(suite,module),daemon=True).start()
        return True

    def run(self,suite,module):
        cmd=[sys.executable,"-u",str(HERE/"run_suite.py"),"--suite",suite,"--base-url",self.backend]
        if module: cmd.extend(["--module",module])
        try:
            env=dict(os.environ,PYTHONIOENCODING="utf-8",NO_PROXY="localhost,127.0.0.1,::1")
            with subprocess.Popen(cmd,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding="utf8",env=env) as proc:
                path=Path(proc.stdout.readline().strip()).resolve()
                if not path.is_relative_to((ROOT/"evals/reports/runs").resolve()):
                    raise RuntimeError("运行器未生成有效归档")
                with self.lock: self.job["archive"]=str(path)
                log=proc.stdout.read()
                code=proc.wait()
            (path/"console.log").write_text(log,encoding="utf8")
            if not (path/"latest.json").exists(): raise RuntimeError("未生成报告，请检查后端登录接口及本批 console.log")
            summary=project_report(path/"latest.json")
            with self.lock: self.job.update(state="finished",exitCode=code,report=dict(label="现场运行 · "+suite,**summary))
        except Exception as exc:
            with self.lock: self.job.update(state="error",error=str(exc))

    def snapshot(self):
        with self.lock: state=self.job.copy()
        count={"planned":0,"checked":0,"passed":0,"failed":0,"skipped":0,"current":""}
        if state.get("archive"):
            path=Path(state["archive"])/"progress.jsonl"
            if path.is_file():
                for line in path.read_text(encoding="utf8").splitlines():
                    try: e=json.loads(line)
                    except json.JSONDecodeError: continue
                    if e["event"]=="start": count.update(planned=e["planned"],skipped=e["skipped"])
                    elif e["event"]=="running": count["current"]=e["id"]
                    elif e["event"]=="checked":
                        count["checked"]+=1
                        count["passed" if e["status"]=="PASS" else "failed"]+=1
        return dict(state,**count)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--port",type=int,default=8765)
    p.add_argument("--base-url",default="http://127.0.0.1:8080")
    args=p.parse_args()
    if urlsplit(args.base_url).hostname not in ("127.0.0.1","localhost","::1"):p.error("演示控制台仅连接本机 HR 后端")
    store=JobStore(args.base_url)
    class Handler(BaseHTTPRequestHandler):
        def respond(self,code,data,ctype="application/json; charset=utf-8"):
            body=(data if isinstance(data,str) else json.dumps(data,ensure_ascii=False)).encode("utf8")
            self.send_response(code);self.send_header("Content-Type",ctype);self.send_header("Content-Length",str(len(body)))
            self.send_header("Cache-Control","no-store");self.end_headers();self.wfile.write(body)
        def local_host(self):
            return self.headers.get("Host") in (f"localhost:{self.server.server_port}",f"127.0.0.1:{self.server.server_port}")
        def do_GET(self):
            if not self.local_host(): return self.respond(403,{"error":"请使用本机入口"})
            if self.path=="/api/state": return self.respond(200,store.snapshot())
            if self.path!="/": return self.respond(404,{})
            html=(ROOT/"frontend/public/evaluation.html").read_text(encoding="utf8")
            return self.respond(200,html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-live="1">'),"text/html; charset=utf-8")
        def do_POST(self):
            if self.path!="/api/run":return self.respond(404,{})
            if not self.local_host() or self.headers.get("Origin")!="http://"+self.headers["Host"]:return self.respond(403,{})
            try:
                size=int(self.headers["Content-Length"])
                if not 0<size<=1024:raise ValueError()
                data=json.loads(self.rfile.read(size));suite=data["suite"];module=data.get("module","")
                if suite not in ("core","generated_700","business") or (module and module not in MODULES):raise ValueError()
            except (ValueError,TypeError,KeyError):return self.respond(400,{"error":"无效的测试范围"})
            return self.respond(202,{"started":True}) if store.start(suite,module) else self.respond(409,{"error":"已有批次运行中"})
    with ThreadingHTTPServer(("127.0.0.1",args.port),Handler) as server:
        print(f"http://127.0.0.1:{server.server_port}",flush=True)
        server.serve_forever()
if __name__=="__main__":main()
