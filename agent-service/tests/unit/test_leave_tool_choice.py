import json

import httpx
import pytest

from hr_agent.config import Settings
from hr_agent.model_client import OpenAICompatibleModelClient


@pytest.mark.parametrize(("message", "role", "names", "choice"), [
    ("请分别告诉我年假总额、已使用和剩余各是多少天？", "user", ["leave_balance", "hr_get_leave_balance"], "required"),
    ("年假余额的计算规定是什么？", "user", ["leave_balance"], "auto"),
    ('{"annualRemaining":7}', "tool", ["leave_balance"], "auto"),
    ("我想看余额", "user", ["knowledge_search"], "auto"),
])
async def test_balance_requires_evidence_only_on_numeric_query(message, role, names, choice):
    def handle(request):
        payload = json.loads(request.content)
        assert payload["tool_choice"] == choice
        assert [t["function"]["name"] for t in payload["tools"]] == names
        return httpx.Response(200, text="data: [DONE]\n\n")

    settings = Settings(model_options="qwen3:1.7b", qwen_api_key="test")
    model = OpenAICompatibleModelClient(settings, httpx.MockTransport(handle))
    tools = [{"type": "function", "function": {"name": name}} for name in names]
    async for _ in model.stream_turn([{"role": role, "content": message}], tools, "qwen3:1.7b"):
        pass
