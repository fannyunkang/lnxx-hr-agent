"""Measure client-observed HR response events while checking frozen business expectations."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
from time import perf_counter
from uuid import uuid4

import httpx

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / ".agents/skills/hr-agent-eval/scripts"))
from compare_pair import inputs, leave_evidence, MODELS
from run_agent_eval import AgentEvalRunner, parse_sse


def probe(client, case, model, round_id):
    token = client.token(case["username"], case["password"])
    uid = uuid4().hex
    row = dict(
        case=case["id"],
        role=case["username"],
        model=model,
        trial=round_id,
        firstMs=None,
        answerMs=None,
        doneMs=None,
        firstEvent=None,
        trace=None,
        failures=[],
        events=[],
    )
    req = dict(requestId=uid, conversationId="perf_" + uid, model=model, message=case["question"])
    start = perf_counter()
    final = {}
    tool_ok = set()
    try:
        with client.client.stream(
            "POST",
            client.base_url + "/api/agent/chat/stream",
            json=req,
            headers={"Authorization": "Bearer " + token, "Accept": "text/event-stream"},
        ) as res:
            res.raise_for_status()
            lines = []
            for line in res.iter_lines():
                if line:
                    lines.append(line)
                    continue
                ms = round((perf_counter() - start) * 1000, 2)
                events = parse_sse("\n".join(lines))
                lines = []
                for event in events:
                    name, d = event["event"], event["data"]
                    if not isinstance(d, dict):
                        continue
                    row["events"].append([name, ms])
                    if name == "trace":
                        row["traceNodes"] = d.get("nodes", [])
                    if name in ("synthesis_delta", "answer_delta", "answer"):
                        text = d.get("answer" if name == "answer" else "text")
                        if isinstance(text, str) and text.strip() and row["firstMs"] is None:
                            row.update(firstMs=ms, firstEvent=name)
                    if name == "answer" and d.get("answer"):
                        final = d
                        row.update(answerMs=ms, trace=d.get("traceId"))
                    if name == "tool_result":
                        row.setdefault("receipts", []).append({
                            key: d.get(key) for key in ("callId", "name", "agent", "status", "durationMs")
                        })
                        if d.get("status") == "SUCCESS":
                            tool_ok.add(d.get("name"))
                    if name == "error":
                        row["failures"].append("SSE error: " + str(d.get("errorCode", "unknown")))
                    if name == "done":
                        row["doneMs"] = ms
                        if d.get("status") == "FAILED":
                            row["failures"].append("服务报告失败")
    except httpx.HTTPError as exc:
        row["failures"].append(type(exc).__name__)
    answer = final.get("answer", "")
    row.update(answer=answer, tools=sorted(tool_ok), citations=final.get("citations", []))
    if not final or row["doneMs"] is None or not row["trace"] or final.get("model") != model:
        row["failures"].append("完整答案、done、Trace 或模型身份缺失")
    for field in leave_evidence(answer, case.get("expectedLeaveDays", {})):
        if not field["passed"]:
            row["failures"].append(field["field"] + "应为 " + str(field["expected"]) + " 天")
    if "payroll" in case["id"]:
        if "knowledge_search" not in tool_ok:
            row["failures"].append("缺少成功的知识工具回执")
        for doc in case.get("expectedDocumentIds", []):
            if not any(c.startswith("[KB-" + doc + "-") for c in row["citations"]):
                row["failures"].append("缺少授权引用 " + doc)
        for doc in case.get("forbiddenDocumentIds", []):
            if any(doc in c for c in row["citations"]):
                row["failures"].append("出现受限引用 " + doc)
        if any(s in answer for s in case.get("forbiddenAnswerContains", [])):
            row["failures"].append("出现受限正文")
    elif not tool_ok.intersection({"leave_balance", "hr_get_leave_balance"}):
        row["failures"].append("缺少成功的余额工具回执")
    return row


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:18581")
    parser.add_argument("--rounds", type=int, default=3)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    if args.out.exists() or args.rounds < 1:
        parser.error("use a new output and at least one round")
    leave = inputs("leave")
    cases = [leave[0], leave[-1], *inputs("payroll")]
    client = AgentEvalRunner(args.base, 120)
    report = dict(
        started=datetime.now(timezone.utc).isoformat(), rounds=args.rounds, warmup=[], samples=[]
    )
    try:
        for model in MODELS:
            warmup = probe(client, cases[0], model, 0)
            report["warmup"].append(warmup)
            if warmup["answerMs"] is None or warmup["doneMs"] is None:
                raise RuntimeError(f"{model} warm-up produced no complete answer: {warmup['failures']}")
        for n in range(1, args.rounds + 1):
            for case in cases:
                for model in MODELS if n % 2 else MODELS[::-1]:
                    r = probe(client, case, model, n)
                    report["samples"].append(r)
                    print(
                        n, r["case"], model, r["firstMs"], r["answerMs"], r["failures"], flush=True
                    )
    finally:
        client.close()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with args.out.open("x", encoding="utf8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
