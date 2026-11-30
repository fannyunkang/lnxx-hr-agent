"""Paired rule / local-model regression on identical role, prompts and seed data."""
import argparse
import json
from pathlib import Path
import re
import sys
import time
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT/"evals/runners"))
import run_agent_eval as ev
from pair_verdict import business_verdict

MODELS = ("demo-rule-agent","qwen3:1.7b")


def inputs(suite):
    folder = ROOT/"evals/datasets/business"
    cases = {c["id"]:c for path in folder.glob("*.jsonl") for c in ev.load_jsonl(path)}
    base = dict(cases["business_structured_leave_001"],expectedAnswerContains=["7"])
    if suite=="leave":
        return [base,dict(base,id="pair_leave_rephrase",question="今年还能休几天？")]
    if suite=="payroll":
        return [cases[k] for k in ("payroll_policy_hr","payroll_policy_employee")]
    return [cases["business_memory_leave_001"]]


class RecordedRunner(ev.AgentEvalRunner):
    def run_stream(self,case,question,conversation_id,request_id):
        run = super().run_stream(case,question,conversation_id,request_id)
        self.turns.append(dict(question=question,answer=run.answer_text,tools=run.tools,
            events=run.event_names,error=run.error,ms=run.duration_ms,
            citations=(run.answer or {}).get("citations",[]),intent=run.intent,
            trace=(run.answer or {}).get("traceId") or (run.trace or {}).get("traceId"),
            model=(run.answer or {}).get("model"),request=request_id,conversation=conversation_id,
            toolEvents=[{k:e["data"][k] for k in ("name","status","summary","errorCode","arguments")
                         if k in e["data"]} for e in run.events if e["event"] in ("tool_start","tool_result")]))
        return run


def write(path,data):
    tmp=path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False),encoding="utf8")
    # Windows readers can briefly hold a sharing lock during dashboard polling.
    for attempt in range(30):
        try:
            tmp.replace(path)
            return
        except PermissionError:
            if attempt==29: raise
            time.sleep(.05)


def main():
    p=argparse.ArgumentParser()
    p.add_argument("--suite",choices=["leave","payroll","memory"],required=True)
    p.add_argument("--repeats",type=int,choices=[1,3],default=1)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--base-url",default="http://127.0.0.1:18581")
    a=p.parse_args()
    a.out.mkdir(parents=True,exist_ok=True)
    report=a.out/"pair.json"
    if report.exists(): p.error("Choose a new output folder")
    cases=inputs(a.suite)
    data=dict(suite=a.suite,repeats=a.repeats,planned=len(cases)*2*a.repeats,rows=[],phase="running")
    runner=RecordedRunner(a.base_url,120)
    try:
        for n in range(1,a.repeats+1):
            for case in cases:
                for model in MODELS if n%2 else reversed(MODELS):
                    item=dict(case,model=model,_dataset="business",conversationId="pair_"+uuid4().hex)
                    turns=item.get("conversation",[item])
                    expected=[{k:v for k,v in {**item,**t}.items() if k.startswith(("expected","forbidden"))} for t in turns]
                    data["current"]=dict(case=case["id"],model=model,trial=n)
                    write(report,data)
                    runner.turns=[]
                    fn=ev.evaluate_memory_case if "conversation" in item else ev.evaluate_single_case
                    result=fn(runner,item)
                    checks=dict(result.checks)
                    failures=list(result.failures)
                    for i,t in enumerate(runner.turns):
                        checks[f"turn_{i+1}_model_identity"]=t["model"]==model
                        if t["model"]!=model: failures.append("未收到所选模型的回答")
                        if a.suite in ("leave","memory"):
                            # Check the value in context, not just a digit somewhere in the reply.
                            pattern=r"(?:剩余|剩下|还有|还可|可用|还剩|剩|还能休|可休|余额)[^。；，\n\d]{0,12}7(?:\.0+)?\s*天" if i==0 else r"(?:已用|已使用|已经使用|已休|已请|已经用了|已用了)[^。；，\n\d]{0,8}3(?:\.0+)?\s*天"
                            ok=bool(re.search(pattern,t["answer"]))
                            checks[f"turn_{i+1}_balance_in_context"]=ok
                            if not ok: failures.append("未明确给出剩余 7 天" if i==0 else "未明确给出已使用 3 天")
                    row=dict(case=case["id"],role=item["username"],trial=n,model=model,
                        turns=runner.turns,expected=expected,checks=checks,failures=failures,
                        passed=all(checks.values()) and not failures,ms=result.duration_ms)
                    row["business"]=business_verdict(row)
                    data["rows"].append(row)
                    write(report,data)
        data.update(phase="done",current=None)
        write(report,data)
    finally:
        runner.close()

if __name__=="__main__": main()
