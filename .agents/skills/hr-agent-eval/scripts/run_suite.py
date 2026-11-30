"""Run the existing HR evaluator into its own directory and record reproducibility metadata."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import sys
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[4]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--suite", choices=["core", "generated_700","business"], required=True)
    parser.add_argument("--module",action="append",default=[])
    parser.add_argument("--base-url", default="http://127.0.0.1:8080")
    parser.add_argument("--judge", action="store_true")
    parser.add_argument("--include-real-models", action="store_true")
    args = parser.parse_args()
    if args.judge and not all(os.getenv(k) for k in ("JUDGE_MODEL_BASE_URL", "JUDGE_MODEL_API_KEY", "JUDGE_MODEL_NAME")):
        parser.error("请先配置 JUDGE_MODEL_BASE_URL、JUDGE_MODEL_API_KEY 和 JUDGE_MODEL_NAME。")
    sys.path.insert(0, str(ROOT / "evals/runners"))
    import run_agent_eval as runner

    folder = runner.DATASETS if args.suite == "core" else runner.DATASETS/args.suite
    files = sorted(folder.glob("*.jsonl"))
    if not files:
        parser.error(f"找不到用例集 {folder}")
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    out = ROOT/"evals/reports/runs"/f"{stamp}-{args.suite}-{uuid4().hex[:8]}"
    out.mkdir(parents=True)
    runner.REPORTS = out
    flags = ["--base-url", args.base_url,"--progress-file",str(out/"progress.jsonl")]
    for module in args.module: flags.extend(["--module",module])
    for path in files:
        flags.extend(["--dataset", path.relative_to(runner.DATASETS).as_posix()])
    if args.judge:
        flags.append("--judge")
    if args.include_real_models:
        flags.append("--include-real-models")
    manifest = {"suite": args.suite, "businessModules":args.module, "realModelCasesEnabled": args.include_real_models,
                "moduleRulesSha256":sha256((ROOT/"evals/runners/business_modules.py").read_bytes()).hexdigest(),
                "judgeRequested": args.judge, "judgeModel": os.getenv("JUDGE_MODEL_NAME") if args.judge else None,
                "runnerSha256": sha256(Path(runner.__file__).read_bytes()).hexdigest(),
                "datasetSha256": {p.name: sha256(p.read_bytes()).hexdigest() for p in files}}
    (out/"manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf8")
    sys.argv = [sys.argv[0], *flags]
    print(out, flush=True)
    return runner.main()

if __name__ == "__main__":
    raise SystemExit(main())
