# HR 同题对照

从统一首页进入「HR 同题对照」，选择业务模块和重复次数。同一题和同一角色分别交给模型和规则流程，页面展示业务判定、严格判定、工具调用、耗时和 Trace。历史批次随代码提供。

统一首页 HR 卡片的「测试用例与执行过程」提供六个原始对照场景、逐轮预期、业务与严格断言，以及 SSE、工具回执和 Trace 节点。点「运行本组」会用规则和 Qwen 对本组每个场景各执行一次，按批次进度更新，逐案完成后可检查节点。用例库由 `python examples/interview/reports/build_case_catalog.py` 从评测器的实际输入生成。只需回放归档时，可从仓库根目录运行 `python -m http.server 8770 --bind 127.0.0.1 --directory examples/interview`，打开 [测试过程页](http://127.0.0.1:8770/live/test-process.html)。

## 年假口语与追问修复

从本机面试首页的 HR 卡片点击「年假修复前后对照」。克隆本仓库后也可直接打开 [离线对照页](live/leave-repair.html)，保留同目录下的 `leave-repair-data.js`。选择题目、模式和修复后轮次，展开实际回答下的工具回执和 Trace。

2026-12-06，同机、同演示账号、相同种子与原题。修复前基线每种组合 1 次，修复后每种组合 3 次。两个目标用例的业务通过从 **1/4 到 12/12**。修复后原年假组共 18/18、多轮组 6/6、薪酬权限回归 12/12 业务通过。目标用例严格断言从 1/4 到 6/12；Qwen 使用已注册的本人查询工具 `leave_balance`，原用例严格指定 `hr_get_leave_balance`。页面保留这项差异。模型冷启动超时的准备批次没有执行用例，未计入分母。

“今年还能休几天？”原先落到 GENERAL，两个模式均无工具回执。修复后可识别当前本人余额的口语问法。“那我已经用了多少？”原先已路由至 LeaveAgent，但旧版 Qwen 的本人查询计划限于空历史，实际 Trace 中第二轮没有工具调用，回答为 0 天。现在结合当前会话上一条用户问题确认本人年假语境，重新查本人余额后交给模型回答。第二轮三次实测均得到成功回执，已用 3 天。新增单元用例在两轮间将已用值从 2 改为 5，检查第二轮使用新的工具数据。

复跑前启动同机演示栈。在仓库根目录执行以下命令，选用新的输出目录。原用例和两种判定口径保持一致。完整批次见 [修复前后五个报告](reports/leave-repair)。

```powershell
$eval = '.agents/skills/hr-agent-eval/scripts/compare_pair.py'
$py = 'agent-service/.venv/Scripts/python.exe'
$batch = Join-Path 'runs' (Get-Date -Format 'yyyyMMdd-HHmmss')
foreach ($suite in @('leave','memory','payroll')) {
    & $py $eval --suite $suite --repeats 3 --out (Join-Path $batch $suite)
}
$ref = 'examples/interview/reports/leave-repair'
& $py examples/interview/reports/build_leave_repair.py --before "$ref/before-leave.json" "$ref/before-memory.json" --after "$batch/leave/pair.json" "$batch/memory/pair.json" --out "$batch/leave-repair-data.js"
```

- [评测 Skill](../../.agents/skills/hr-agent-eval/SKILL.md) 包含用例构建与执行流程。
- [模块用例](../../evals/datasets/business) 和 [运行器](../../evals/runners) 管理薪酬、假期等业务场景。
- 现场评测需要先准备仓库的 HR 后端、Agent 与本机模型环境。后端使用 Java 21；本地模型启动器支持通过 `LLAMA_SERVER_EXE` 指定 llama-server 路径、通过 `OLLAMA_MODELS` 指定模型目录。启动逻辑见 [check_local.py](hr-run/check_local.py)。
从 HR 仓库根目录准备 Windows 现场运行环境：

```powershell
python -m venv agent-service/.venv
agent-service/.venv/Scripts/python.exe -m pip install -e ./agent-service
mvn -f backend/pom.xml test
npm --prefix frontend ci
npm --prefix frontend run build
```

启动器从本次 Maven 测试生成的 Surefire XML 读取本机 JDK 和 classpath。模型对照另需本机 llama-server 和 Ollama 的 qwen3:1.7b 模型文件。

[统一首页及启动步骤](https://github.com/fannyunkang/WebWorld/tree/interview/agent-workbenches-20261130/examples/interview_portal)。

## 2026-12-05 首页实跑

同一批演示种子、每个用例每种模式一次。按完整用例计分，多轮包含两次问答。点击批次可核对原始证据。

| 模块 | 规则业务 / 严格 | Qwen 业务 / 严格 |
|---|---|---|
| [薪酬双角色](hr-run/pairs/1d479972ca22403da69e6861f56d902c/pair.json) | 2/2 · 2/2 | 2/2 · 2/2 |
| [年假数值](hr-run/pairs/7cb539b2bb4a429ead67a5c9b3ce70df/pair.json) | 2/3 · 2/3 | 1/3 · 0/3 |
| [多轮追问](hr-run/pairs/23537f071bb74b67bb57ec3a15e85690/pair.json) | 1/1 · 1/1 | 0/1 · 0/1 |

Qwen 在原问返回正确余额并成功调用已登记的等价工具；严格工具名断言失败。两种模式都未在“今年还能休几天”中查到本人余额。三字段明细只有规则完整给出 10、3、7；多轮追问中 Qwen 回答已用 0 天，标准为 3 天。

## 第四期性能与回归

性能探针复用同题用例、角色登录和年假字段断言。通过流式 HTTP 测量有效正文、完整回答和结束事件，正式三轮与预热分开。[原始流式证据](performance/baseline.json) · [复跑脚本](performance/hr_stream.py)

年假明细修复沿用原用例、登录身份和模型。三轮对照均保留逐次回答、SSE 时刻、Trace ID 和后端节点，预热单列。Qwen 年假明细由 0/3 变为 3/3，完整回答 P50 由 3.72 秒变为 8.33 秒。[修复前](performance/repairs/before.json) · [修复后](performance/repairs/after.json)

### Qwen 年假明细提速

沿用上一批 24 次问答的账号、顺序、模型与断言。年假明细原来两次模型调用的中位耗时依次为 5639 ms、2633 ms，中间的余额查询为 41 ms。现在对无历史、仅请求本人当前年假数值的首轮查询直接安排只读工具，工具仍以当前登录身份执行。一次真实 Qwen 调用根据新回执作答。其他问法仍经过正常的模型工具循环。

| 3 轮同题 | 首个非空正文 P50 | 完整回答 P50 | 三字段及成功工具回执 |
| --- | ---: | ---: | ---: |
| 上次达标基线 | 8331.51 ms | 8331.94 ms | 3/3 |
| 本次优化前 | 7997.68 ms | 7997.96 ms | 3/3 |
| 本次优化后 | 2475.70 ms | 2476.68 ms | 3/3 |

首个有效输出和完整回答均采用客户端 SSE 事件计时。冷启动与预热排除，P50 为三个独立会话的中位数。三个成功回执带有不同的调用 ID。本次整批回归为 24/24。启动 HR 面试服务后，在仓库根目录运行 `python examples/interview/performance/hr_stream.py --rounds 3 --out runs/new-hr-batch.json`，输出路径需尚未使用。[本次优化前原始记录](performance/leave-latency/control.json) · [优化后原始记录](performance/leave-latency/optimized.json) · [实测环境](performance/leave-latency/environment.json)
