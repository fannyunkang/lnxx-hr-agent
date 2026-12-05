"""Regression cases for the field-level leave oracle."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / ".agents/skills/hr-agent-eval/scripts"))
from compare_pair import leave_evidence


class LeaveFieldsTest(unittest.TestCase):
    def evaluate(self, answer):
        gold = {"总额": 10, "已用": 3, "剩余": 7}
        return {item["field"]: item["passed"] for item in leave_evidence(answer, gold)}

    def test_field_values(self):
        self.assertTrue(all(self.evaluate("年假总额 10.0 天，已使用三天，剩余7天。").values()))

    def test_swapped_or_missing_values(self):
        self.assertEqual(self.evaluate("总额10天，已用7天，剩余3天。"),
                         {"总额": True, "已用": False, "剩余": False})
        self.assertFalse(any(self.evaluate("10天、3天、7天。").values()))

    def test_used_balance_wording_preserves_the_actual_wrong_value(self):
        fields = leave_evidence("您已使用的年假余额为0天。", {"已用": 3, "剩余": 7})
        self.assertEqual(fields[0]["observed"], ["0"])
        self.assertFalse(fields[0]["passed"])
        self.assertEqual(fields[1]["observed"], [])

    def test_contradictory_field(self):
        self.assertFalse(self.evaluate("剩余7天，剩余0天。")["剩余"])

if __name__ == "__main__":
    unittest.main()
