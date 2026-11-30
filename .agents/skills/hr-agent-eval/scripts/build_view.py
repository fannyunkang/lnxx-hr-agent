"""Build a self-contained interview view from actual run_agent_eval.py reports."""
import argparse
import json
import os
from pathlib import Path
import tempfile


def project_report(path):
    raw = json.loads(path.read_text(encoding="utf-8-sig"))
    summary = raw["summary"]
    cases = []
    for r in raw["results"]:
        cases.append({
            "id": r["case_id"], "dataset": r["dataset"], "status": r["status"],
            "model": r.get("model"), "intent": r.get("intent"), "tools": r.get("tools", []),
            "trace": r.get("trace_id"), "ms": r.get("duration_ms"),
            "checks": {**r.get("metrics", {}), **r.get("checks", {})},
            "judge": (r.get("judge") or {}).get("status"),
            "modules":r.get("businessModules") or ["legacy"],"tagSource":r.get("moduleSource"),
            "scenario":r.get("scenario") or r.get("category"),"evidence":r.get("evidence",[]),
        })
    for r in raw["skipped"]:
        cases.append({"id": r["id"], "dataset": r["dataset"], "status": "SKIP", "reason": r.get("reason"),
                      "modules":r.get("businessModules") or ["legacy"],"scenario":r.get("scenario")})
    counts = {k: sum(r["status"] == k for r in cases) for k in ("PASS", "FAIL", "SKIP")}
    if (len(cases), counts["PASS"], counts["FAIL"], counts["SKIP"], counts["PASS"]+counts["FAIL"]) != tuple(
        summary[k] for k in ("total", "passed", "failed", "skipped", "executed")
    ):
        raise ValueError(f"Report totals disagree with case records: {path}")
    return {"at": summary["generatedAt"], "cases": cases, "metrics": summary.get("metrics", {}),
            "judged": (summary.get("judge") or {}).get("executed")}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", nargs=2, action="append", required=True, metavar=("LABEL", "JSON"))
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    runs = [dict(label=label, **project_report(Path(path))) for label,path in args.report]
    template = Path(__file__).with_name("workbench.html").read_text(encoding="utf8")
    data = json.dumps(runs, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=args.out.parent, mode="w", encoding="utf8", delete=False) as out:
        out.write(template.replace("/*REPORT_DATA*/", data))
    os.replace(out.name, args.out)


if __name__ == "__main__":
    main()
