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
