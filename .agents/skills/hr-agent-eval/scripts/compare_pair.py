"""Paired rule / local-model regression on identical role, prompts and seed data."""
import argparse
import json
from pathlib import Path
import re
import sys
import time
from uuid import uuid4
from datetime import datetime, timezone
from decimal import Decimal

import httpx

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT/"evals/runners"))
import run_agent_eval as ev
from pair_verdict import business_verdict

MODELS = ("demo-rule-agent","qwen3:1.7b")


def inputs(suite):
    folder = ROOT/"evals/datasets/business"
    cases = {c["id"]:c for path in folder.glob("*.jsonl") for c in ev.load_jsonl(path)}
    base = dict(cases["business_structured_leave_001"],expectedAnswerContains=["7"], expectedLeaveDays={"剩余": 7})
    if suite=="leave":
        return [base, dict(base, id="pair_leave_rephrase", question="今年还能休几天？"),
                dict(base, id="pair_leave_breakdown", question="请分别告诉我年假总额、已使用和剩余各是多少天？",
                     expectedLeaveDays={"总额": 10, "已用": 3, "剩余": 7})]
    if suite=="payroll":
        return [cases[k] for k in ("payroll_policy_hr","payroll_policy_employee")]
    memory = cases["business_memory_leave_001"]
    for turn, values in zip(memory["conversation"], ({"剩余": 7}, {"已用": 3})):
        turn["expectedLeaveDays"] = values
    return [memory]


# The E1001 oracle is fixed by V2__demo_data.sql. Match the value next to its label.
LABELS = {
    "总额": r"(?:总额|总天数|年假总数|年假额度|总计|共有|总共|合计)",
    "已用": r"(?:已经使用|已使用|已经用了|已用了|已用|已休|已请)",
    "剩余": r"(?:剩余|剩下|还有|还可|可用|还剩|还能休|可休|余额)",
}
CHINESE_DAYS = dict(zip("零一二三四五六七八九十", range(11)))


def leave_evidence(answer, expected):
    labels = "|".join(f"(?P<{field}>{pattern})" for field, pattern in LABELS.items())
    pattern = (f"(?:{labels})" + r"(?:的)?(?:年假)?(?:天数|假期|额度|时间|余额)?"
               r"(?:约为|为|是|有|共|了)?[\s：:*]*(-?\d+(?:\.\d+)?|[零一二三四五六七八九十]+)\s*(?:个工作日|天)")
    observed = {field: [] for field in LABELS}
    for match in re.finditer(pattern, answer):
        field = next(field for field in LABELS if match.group(field))
        observed[field].append(match.group(len(LABELS) + 1))

    findings = []
    for field, days in expected.items():
        values = observed[field]
        def matches(value):
            if value in CHINESE_DAYS:
                return CHINESE_DAYS[value] == days
            return value[0] in "-0123456789" and Decimal(value) == days
        findings.append(dict(field=field, expected=days, observed=values,
                             passed=bool(values) and all(matches(value) for value in values)))
    return findings


class RecordedRunner(ev.AgentEvalRunner):
    def run_stream(self,case,question,conversation_id,request_id):
        run = super().run_stream(case,question,conversation_id,request_id)
        trace_id = (run.answer or {}).get("traceId") or (run.trace or {}).get("traceId")
        nodes = []
        if trace_id:
            try:
                response = self.client.get(self.base_url + "/api/traces", headers={
                    "Authorization": "Bearer " + self.token(case["username"], case["password"])})
                response.raise_for_status()
                trace = next((record for record in response.json()
                              if record.get("traceId") == trace_id and record.get("requestId") == request_id), {})
                nodes = [{key: node.get(key) for key in ("name", "status", "durationMs", "errorCode")}
                         for node in trace.get("nodes", [])]
            except (httpx.HTTPError, ValueError):
                pass  # Surface unavailable node evidence separately from business checks.
        self.turns.append(dict(traceNodes=nodes, question=question,answer=run.answer_text,tools=run.tools,
            events=run.event_names,error=run.error,ms=run.duration_ms,
            citations=(run.answer or {}).get("citations",[]),intent=run.intent,
            trace=trace_id,
            model=(run.answer or {}).get("model"),request=request_id,conversation=conversation_id,
            toolEvents=[{k:e["data"][k] for k in ("name","status","callId","durationMs","errorCode","arguments","balance")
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
    data=dict(version=2, startedAt=datetime.now(timezone.utc).isoformat(), suite=a.suite,repeats=a.repeats,planned=len(cases)*2*a.repeats,rows=[],phase="running")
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
                        checks[f"turn_{i+1}_trace_id"] = bool(t["trace"])
                        if not t["trace"]:
                            failures.append(f"第 {i+1} 轮缺少 Trace ID")
                        t["fields"] = leave_evidence(t["answer"], expected[i].get("expectedLeaveDays", {}))
                        for field in t["fields"]:
                            checks[f"turn_{i+1}_年假{field['field']}"] = field["passed"]
                            if not field["passed"]:
                                actual = "、".join(field["observed"]) or "未识别到带字段名的天数"
                                failures.append(f"第 {i+1} 轮{field['field']}应为 {field['expected']} 天，实际：{actual}")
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
