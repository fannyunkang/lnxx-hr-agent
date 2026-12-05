import json

import pytest

from hr_agent.api.schemas import AgentRunRequest, ToolResponse
from hr_agent.config import Settings
from hr_agent.graph.builder import HrAgentGraph
from hr_agent.graph.router import is_self_leave_read
from hr_agent.model_client import ModelCompleted


@pytest.mark.parametrize(("question", "eligible"), [
    ("请分别告诉我年假总额、已使用和剩余各是多少天？", True),
    ("看看我今年的年假余额", True),
    ("查询张三年假余额", False),
    ("我去年年假余额是多少？", False),
    ("我的年假余额怎么计算？", False),
    ("她还有几天年假？", False),
    ("我的年假余额和部门考勤", False),
])
def test_only_unambiguous_self_reads(question, eligible):
    assert is_self_leave_read(question) is eligible


async def test_qwen_synthesizes_current_authenticated_receipt():
    class Backend:
        async def execute(self, tool_name, request_id, user_context, arguments=None):
            assert tool_name == "leave_balance" and not arguments
            assert user_context.employee_id == "E1001"
            return ToolResponse(tool=tool_name, success=True, data={
                "annualTotal": 14, "annualUsed": 2, "annualRemaining": 12,
            })

    class Model:
        async def stream_turn(self, messages, tools, model=None):
            assert model == "qwen3:1.7b" and messages[-1]["role"] == "tool"
            values = json.loads(messages[-1]["content"])
            yield ModelCompleted("{annualTotal}/{annualUsed}/{annualRemaining}".format(**values))

    graph = HrAgentGraph(Settings(model_options="qwen3:1.7b", redis_enabled=False), Backend(), Model())
    req = AgentRunRequest.model_validate({
        "message": "请告诉我年假明细", "model": "qwen3:1.7b",
        "userContext": {"username":"employee","employeeId":"E1001","role":"EMPLOYEE","department":"研发部"},
    })
    events = [ev async for ev in graph.events(req)]
    assert next(ev.data["answer"] for ev in events if ev.name == "answer") == "14/2/12"
    assert [ev.data["status"] for ev in events if ev.name == "tool_result"] == ["SUCCESS"]
    nodes = next(ev.data["nodes"] for ev in events if ev.name == "trace")
    assert [n["name"] for n in nodes if n["name"] in {"tool","model","plan_self_leave"}] == [
        "plan_self_leave", "tool", "model",
    ]
