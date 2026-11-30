"""Business coverage is independent of evaluation scenario (permissions, RAG, SSE, etc.)."""
MODULES = {"payroll":"薪酬", "leave":"假期", "attendance":"考勤", "approval":"审批",
           "profile":"员工档案", "policy":"通用制度", "general":"通用对话", "unassigned":"未归类"}
SIGNALS = {
    "payroll": ("薪酬","工资","薪资","绩效","payroll"),
    "leave": ("年假","请假","休假","调休","leave_balance"),
    "attendance": ("出勤","考勤","上班","迟到","attendance"),
    "approval": ("审批","approval_status"),
    "profile": ("员工档案","员工名单","员工列表","岗位","employee_profile","search_employee"),
}

def tag_case(case):
    if "businessModules" in case:
        tags=case["businessModules"]
        if not isinstance(tags,list) or not tags or any(not isinstance(t,str) or t not in MODULES for t in tags):
            raise ValueError(f"{case['id']}: businessModules 必须是已登记业务模块的非空列表")
        return list(dict.fromkeys(tags)), "explicit"
    turns=[case,*case.get("conversation",[])]
    text=" ".join(" ".join([t.get("question",""),t.get("expectedIntent",""),*t.get("expectedTools",[])]) for t in turns).lower()
    tags=[key for key,words in SIGNALS.items() if any(w in text for w in words)]
    if not tags:
        tags=["policy" if ("knowledge" in text or "制度" in text) else "general" if case.get("category")=="general" else "unassigned"]
    return tags,"inferred"

def coverage(results,skipped):
    counts={}
    def record(tags,status):
        for tag in tags:
            row=counts.setdefault(tag,{"total":0,"executed":0,"passed":0,"failed":0,"skipped":0})
            row["total"]+=1
            row[status]+=1
            if status!="skipped": row["executed"]+=1
    for result in results:
        record(result.businessModules,"passed" if result.status=="PASS" else "failed")
    for case in skipped:
        record(case["businessModules"],"skipped")
    return counts
