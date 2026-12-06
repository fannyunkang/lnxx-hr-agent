"""Build the offline comparison from four completed HR Skill reports."""
import argparse
import json
from pathlib import Path


def extract(files):
    cases = {"pair_leave_rephrase", "business_memory_leave_001"}
    records = []
    for path in files:
        batch = json.loads(path.read_text(encoding="utf-8-sig"))
        if batch["phase"] != "done" or len(batch["rows"]) != batch["planned"]:
            raise ValueError(f"Incomplete batch: {path}")
        for row in batch["rows"]:
            if row["case"] not in cases:
                continue
            records.append({key: row[key] for key in (
                "case", "role", "model", "trial", "turns", "business", "passed", "failures", "expected"
            )} | {"batch": batch.get("id") or path.parent.name})
    return records


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", nargs=2, type=Path, required=True)
    parser.add_argument("--after", nargs=2, type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    payload = {"before": extract(args.before), "after": extract(args.after)}
    args.out.write_text("const leaveComparison = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
