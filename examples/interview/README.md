# HR 同题对照

从统一首页进入「HR 同题对照」，选择业务模块和重复次数。同一题和同一角色分别交给模型和规则流程，页面展示业务判定、严格判定、工具调用、耗时和 Trace。历史批次随代码提供。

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
