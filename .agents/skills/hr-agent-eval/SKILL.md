---
name: hr-agent-eval
description: 运行人力知识 Agent 的 HTTP/SSE 行为评测，按用例核对路由、工具、引用及回放，归档结果并刷新项目的面试评测工作台。
---

在 lnxx-hr-agent 根目录执行。Python 使用 agent-service 的依赖环境。登录、工具和制度测试依赖已经初始化演示数据的本地服务。回归测试会产生演示会话和 Trace。

## 按业务模块编写和运行

需要比较规则与模型时，可从本机面试首页打开「HR 同题对照」。原问题与改写、薪酬的双角色、两轮追问均使用现有业务用例与 SSE 断言。页面会按需启动隔离的 HR 实例与本机 Qwen3 1.7B。命令行可在相同服务上执行 `python .agents/skills/hr-agent-eval/scripts/compare_pair.py --suite leave --repeats 3 --out <新批次目录>`。可选场景为 leave、payroll、memory。按批次、用例、轮次和每条请求的 Trace 排查首个失败，分别核对答案和工具名。

首页 HR 卡片可直接选“薪酬”“年假数值”或“多轮追问”，点击“现场运行”。也可打开同一模块最近实测。每次新批次分别生成两种模式的独立会话，两轮追问在各自会话中连续执行。不要将历史归档当成本次执行。

年假数值组含本人原问、口语改写和三字段明细。标准来自 E1001 演示种子（`V2__demo_data.sql`，总额 10、已用 3、剩余 7 天）。按题目要求匹配带字段名的天数；明细题必须三项同时正确，未识别字段要回查原文。多轮依次要求剩余和已用。工作台分别展示业务与严格结论，失败项可展开查看该轮预期、实际值、工具回执、SSE、Trace ID 和节点状态。历史旧批次保留原评分口径。

在 `evals/datasets/business/` 为业务模块编写 JSONL，现有例子见 `payroll.jsonl` 和 `leave.jsonl`。每条用例使用唯一 id、演示角色和提问，`businessModules` 标业务范围，`category` 保留结构化查询、权限、RAG 或多轮等场景。年假余额与审批组合可标 `["leave","approval"]`。按任一模块筛选时匹配该用例；全批次按唯一 ID 计数。历史用例在执行时根据问题和预期工具推断模块，explicit/inferred 写入报告；缺少标签的旧报告显示“历史报告未标注”。

用例从业务能力和演示种子数据出发。薪酬当前覆盖 HR_ONLY 制度可见性：固定完全相同的提问，用 HR、管理员和普通员工执行。用 expectedDocumentIds、forbiddenDocumentIds 核对实际结构化引用，配合答案片段与成功的工具返回，避免把工具故障误判成权限通过。假期可按本人／代查、数值／制度、单轮／追问设计。为演示用例设置 showEvidence 会在本批报告保留问题、SSE 事件名称、预期与实际引用。添加新的业务模块时同步更新 business_modules.py 的模块名和工作台标签。

```powershell
$python = '.\agent-service\.venv\Scripts\python.exe'
$toolsDir = '.agents/skills/hr-agent-eval/scripts'
& $python "$toolsDir/run_suite.py" --suite business --module payroll
& $python "$toolsDir/run_suite.py" --suite business --module leave
& $python "$toolsDir/serve.py"
```

浏览器打开 http://127.0.0.1:8765/，选择用例集与业务模块并点击“开始评测”。页面从实际运行的 progress.jsonl 读取进度，结束后自动展示新报告。已有批次的回放入口在项目登录页和侧栏。规模集与核心集同样支持 --module，可重复传入以取并集。现场执行默认走规则模式；需要模型或 Judge 用下面的命令行选项。

1. 启动基础项目并确认后端能接受演示账号登录。完整栈入口是 `./scripts/start-all.ps1`。需要时用 `--base-url` 选择当前实例。记录实际后端版本、运行时、工具传输、数据库和模型模式，方便解释对照实验。
2. 先运行核心人工样本，再按任务运行规模集。下面两条命令复用项目自带的 HTTP/SSE runner，每次新建一个归档目录并记录输入文件和 runner 的 SHA-256。

```powershell
$toolsDir = '.agents/skills/hr-agent-eval/scripts'
$python = './agent-service/.venv/Scripts/python.exe'
& $python "$toolsDir/run_suite.py" --suite core
& $python "$toolsDir/run_suite.py" --suite generated_700
```

3. runner 使用用例定义的身份认证并发起单轮或多轮会话，解析 SSE，核查意图、工具、答案和引用；部分用例还会查询 checkpoint 并检验事件回放。根据需要用 `--include-real-models` 执行标记为需要模型的用例。加入 `--judge` 时使用环境变量 `JUDGE_MODEL_BASE_URL`、`JUDGE_MODEL_API_KEY`、`JUDGE_MODEL_NAME`。分开报告业务模型与裁判模型、Judge 有效评分数及错误数。
4. 打开命令打印目录下的 latest.json。退出码 1 可能表示用例失败，先核对是否生成报告，再查看 case_id、首个失败断言、工具和 trace_id；缺失报告属于运行中断。通过率分母是实际执行数。按相同 ID 配对比较，统计修复和退化，另外检查重复问法。仓库里的 recall_at_5 / mrr 使用布尔代理检查，解释检索排序时应使用标注相关文档和实际排名另算。
5. 从工作台的“导入本地 runner 报告”选择刚生成的 latest.json，即可查看当前批次。需要固化为默认展示时，用明确的批次名重新生成视图。替换以下占位路径，按需要重复 `--report` 保留基线；第一份作为默认展示。页面内嵌逐条检查结果，可以离线打开。

```powershell
& $python "$toolsDir/build_view.py" --report '改进后 · 规则模式' '<改进批次>/latest.json' --report '基线 · 规则模式' '<基线批次>/latest.json' --out frontend/public/evaluation.html
```

6. 从 Vue 登录页或侧栏进入评测工作台。演示“请假流程是什么？”时对照两批次的 gen_rag_002，核对知识工具、引用断言及 Trace。再展示一个仍失败的用例。已验证的演示批次和测试条件见 [面试复跑记录](references/interview-run.md)。
