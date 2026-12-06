import json

import pytest

from hr_agent.api.schemas import AgentRunRequest, ToolResponse
from hr_agent.config import Settings
from hr_agent.graph.builder import HrAgentGraph
from hr_agent.graph.router import classify_intent, is_self_leave_read, is_self_used_followup
from hr_agent.model_client import ModelCompleted


@pytest.mark.parametrize(("question", "eligible"), [
    ("请分别告诉我年假总额、已使用和剩余各是多少天？", True),
    ("看看我今年的年假余额", True),
    ("查询张三年假余额", False),
    ("我去年年假余额是多少？", False),
    ("我的年假余额怎么计算？", False),
    ("她还有几天年假？", False),
    ("我的年假余额和部门考勤", False),
    ("今年还能休几天？", True),
    ("她今年还能休几天？", False),
    ("今年还能休几天病假？", False),
])
def test_only_unambiguous_self_reads(question, eligible):
    assert is_self_leave_read(question) is eligible


def test_colloquial_route_and_followup_scope():
    assert classify_intent("今年还能休几天？") == ("LEAVE_BALANCE", "leave_balance")
    followup = "那我已经用了多少？"
    for previous, expected in [("我还有多少年假？", True), ("查 E1002 的年假", False),
                               ("查我的考勤", False), ("", False)]:
        history = [{"role": "user", "content": previous}, {"role": "assistant", "content": "年假余额"}]
        assert is_self_used_followup(followup, history) is expected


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


async def test_used_followup_reads_new_receipt_in_same_conversation():
    balances = iter([2, 5])

    class Backend:
        async def execute(self, tool_name, request_id, user_context, arguments=None):
            assert tool_name == "leave_balance" and user_context.employee_id == "E1001"
            used = next(balances)
            return ToolResponse(tool=tool_name, success=True, data={
                "annualTotal": 14, "annualUsed": used, "annualRemaining": 14 - used,
            })

    class Model:
        async def stream_turn(self, messages, tools, model=None):
            assert messages[-1]["role"] == "tool"
            receipt = json.loads(messages[-1]["content"])
            yield ModelCompleted(f"已使用 {receipt['annualUsed']} 天，剩余 {receipt['annualRemaining']} 天。")

    graph = HrAgentGraph(Settings(model_options="qwen3:1.7b", redis_enabled=False), Backend(), Model())
    for question, used in [("今年还能休几天？", 2), ("那我已经用了多少？", 5)]:
        request = AgentRunRequest.model_validate({
            "message": question, "model": "qwen3:1.7b", "conversationId": "same-thread",
            "userContext": {"username": "employee", "employeeId": "E1001", "role": "EMPLOYEE", "department": "研发部"},
        })
        events = [event async for event in graph.events(request)]
        receipt, = [event.data for event in events if event.name == "tool_result"]
        assert receipt["status"] == "SUCCESS" and receipt["balance"]["annualUsed"] == used
        assert f"已使用 {used} 天" in next(e.data["answer"] for e in events if e.name == "answer")
