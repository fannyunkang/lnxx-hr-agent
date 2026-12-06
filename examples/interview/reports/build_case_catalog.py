"""Export the paired evaluator's public case definitions for the interview UI."""
import json
import sys
from pathlib import Path

INTERVIEW = Path(__file__).resolve().parents[1]
ROOT = INTERVIEW.parents[1]
sys.path.insert(0, str(ROOT / ".agents/skills/hr-agent-eval/scripts"))
from compare_pair import MODELS, inputs


def public_fields(case):
    keys = {"id", "username", "category", "businessModules", "question", "metrics", "showEvidence"}
    return {k: v for k, v in case.items() if k in keys or k.startswith(("expected", "forbidden"))}


def export():
    catalog = []
    for suite in ("leave", "memory", "payroll"):
        for case in inputs(suite):
            item = dict(public_fields(case), suite=suite, modes=list(MODELS))
            if "conversation" in case:
                item["conversation"] = [public_fields(t) for t in case["conversation"]]
            catalog.append(item)
    archives = []
    for path in sorted((INTERVIEW / "reports/leave-repair").glob("*.json")):
        report = json.loads(path.read_text(encoding="utf8"))
        archives.append(dict(id=report["id"], suite=report["suite"], file=path.name,
                             repeats=report["repeats"], before=path.name.startswith("before")))
    output = json.dumps(dict(cases=catalog, archives=archives), ensure_ascii=False, indent=2)
    (INTERVIEW / "live/case-catalog.json").write_text(output + "\n", encoding="utf8")


if __name__ == "__main__":
    export()
