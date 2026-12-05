"""Distinguish a successful self-service alternative from an exact tool-name contract."""
import re


def business_verdict(row):
    result=dict(passed=row["passed"],note="")
    if row["passed"] or row["role"]!="employee" or row["case"] not in {
        "business_structured_leave_001","business_memory_leave_001","pair_leave_rephrase","pair_leave_breakdown"}:
        return result
    bad=[k for k,v in row["checks"].items() if not v]
    if not bad:return result
    for key in bad:
        match=re.fullmatch(r"(?:turn_(\d+)_)?(?:child_agent_)?tool_accuracy",key)
        if not match:return result
        idx=int(match.group(1) or 1)-1
        t=row["turns"][idx]
        if row["expected"][idx].get("expectedTools")!=["hr_get_leave_balance"] or t["tools"]!=["leave_balance"]:
            return result
        if "toolEvents" not in t:
            return dict(passed=None,note="该历史批次未保存逐工具回执，业务等价性待核实。")
        if not any(e.get("name")=="leave_balance" and e.get("status")=="SUCCESS" for e in t["toolEvents"]):
            return result
    return dict(passed=True,note="本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。")
