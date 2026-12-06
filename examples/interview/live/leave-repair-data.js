const leaveComparison = {
  "before": [
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "你好，我是人力知识 Agent。你可以问我员工档案、考勤、年假、审批、公司制度，也可以让 HR 查询授权范围内的员工信息。",
          "tools": [],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 28,
          "citations": [],
          "intent": "GENERAL",
          "trace": "ea43cffd-a536-43d6-a10d-219929d4beee",
          "model": "demo-rule-agent",
          "request": "eval_pair_leave_rephrase_b92d6ffe",
          "conversation": "pair_23e067ebfedd44009f81d3c7d4f44b25",
          "toolEvents": [],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [],
              "passed": false
            }
          ]
        }
      ],
      "business": {
        "passed": false,
        "note": ""
      },
      "passed": false,
      "failures": [
        "intent expected LEAVE_BALANCE got GENERAL",
        "tools expected ['hr_get_leave_balance'] got []",
        "answer missing snippets ['7']: 你好，我是人力知识 Agent。你可以问我员工档案、考勤、年假、审批、公司制度，也可以让 HR 查询授权范围内的员工信息。",
        "第 1 轮剩余应为 7 天，实际：未识别到带字段名的天数"
      ],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "d89d3563ddab4dbeafbb3117a57a775b"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 8413,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "您好，您当前查询的是年度年假天数。根据公司制度，员工每年可享受的年假天数根据其岗位和职级有所不同。例如，一般员工每年可休5天，主管级员工可休10天，具体以公司实际制度为准。\n\n如需了解您的具体年假天数，建议您查询个人档案中的“年假信息”或联系人力资源部门确认。",
          "tools": [],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 8435,
          "citations": [],
          "intent": "GENERAL",
          "trace": "6acf6b9f-79c7-41ef-9f81-031302688c9d",
          "model": "qwen3:1.7b",
          "request": "eval_pair_leave_rephrase_3a83791c",
          "conversation": "pair_5354c957088643e1b767c1a6c614a10b",
          "toolEvents": [],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "5",
                "10"
              ],
              "passed": false
            }
          ]
        }
      ],
      "business": {
        "passed": false,
        "note": ""
      },
      "passed": false,
      "failures": [
        "intent expected LEAVE_BALANCE got GENERAL",
        "tools expected ['hr_get_leave_balance'] got []",
        "answer missing snippets ['7']: 您好，您当前查询的是年度年假天数。根据公司制度，员工每年可享受的年假天数根据其岗位和职级有所不同。例如，一般员工每年可休5天，主管级员工可休10天，具体以公司实际制度为准。\n\n如需了解您的具体年假天数，建议您查询个人档案中的“年假信息”或联系人力资源部门确认。",
        "第 1 轮剩余应为 7 天，实际：5、10"
      ],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "d89d3563ddab4dbeafbb3117a57a775b"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 46,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 45,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 72,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "aa461752-6ac2-4040-854c-6e0ba6c737b0",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_1_433e0d35",
          "conversation": "pair_663809237099450f8ec98bf994de2e52",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_demo_hr_get_leave_balance"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_demo_hr_get_leave_balance",
              "durationMs": 45
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 51,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 50,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 70,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "0164e718-ba26-4dd8-bd2e-2bc86d977587",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_2_8705d551",
          "conversation": "pair_663809237099450f8ec98bf994de2e52",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_demo_hr_get_leave_balance"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_demo_hr_get_leave_balance",
              "durationMs": 50
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "064144881455418991a5b1a4b9f1c7ba"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 2182,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 46,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 2134,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "您目前的年假余额为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 2209,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "c3798c49-b3ac-45c1-9226-bf1a0edc03da",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_1_da291731",
          "conversation": "pair_94e37994d92f4fa9afd4f3bd81c1a8ca",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_3e1ea983bd2c40be8567ad004209a133"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_3e1ea983bd2c40be8567ad004209a133",
              "durationMs": 46
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1314,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1314,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "您已使用的年假余额为0天。",
          "tools": [],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1340,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "aa2f6f3b-3b5f-49c8-a6f0-726a638658ee",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_2_dd732497",
          "conversation": "pair_94e37994d92f4fa9afd4f3bd81c1a8ca",
          "toolEvents": [],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "0"
              ],
              "passed": false
            }
          ]
        }
      ],
      "business": {
        "passed": false,
        "note": ""
      },
      "passed": false,
      "failures": [
        "turn_1_tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "turn_1_child tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "turn_2_answer missing snippets ['3']: 您已使用的年假余额为0天。",
        "turn_2_context carryover missing expected content: 您已使用的年假余额为0天。",
        "第 2 轮已用应为 3 天，实际：0"
      ],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "064144881455418991a5b1a4b9f1c7ba"
    }
  ],
  "after": [
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 55,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 54,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 83,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "8d806221-70b4-4cdd-a994-2a9ef41891c6",
          "model": "demo-rule-agent",
          "request": "eval_pair_leave_rephrase_0bb997ba",
          "conversation": "pair_b8c80d20370e4cc1b745c83b70edc045",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_081118ceb1054098958731a20e4bda1d"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_081118ceb1054098958731a20e4bda1d",
              "durationMs": 54,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1591,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 55,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1535,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "今年你还可休年假 7 天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1623,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "fa757b0b-7345-459b-ba40-2d0697a5894c",
          "model": "qwen3:1.7b",
          "request": "eval_pair_leave_rephrase_a584fd9d",
          "conversation": "pair_cfac893351754b448372c155493e0425",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_20c0e79291fb4455b473d3c30f83c760"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_20c0e79291fb4455b473d3c30f83c760",
              "durationMs": 55,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 2,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1548,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 50,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1497,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "今年你还可休年假 7 天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1579,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "d9826734-641e-4431-86ee-bfcf5a211fdb",
          "model": "qwen3:1.7b",
          "request": "eval_pair_leave_rephrase_ef60632e",
          "conversation": "pair_62596934a6e745c49b716d1f5b9cdefc",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_b2724ca61b8f4604b6035fdb0c14d134"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_b2724ca61b8f4604b6035fdb0c14d134",
              "durationMs": 50,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 2,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 46,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 45,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 69,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "a6425267-0dc3-44fd-8c4a-dea914170f6e",
          "model": "demo-rule-agent",
          "request": "eval_pair_leave_rephrase_ecc087ab",
          "conversation": "pair_09e9c03683fc469d9e86924e3a71dc54",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_e1c214af0939497b9800ddbb676a9351"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_e1c214af0939497b9800ddbb676a9351",
              "durationMs": 45,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 3,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 48,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 47,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 70,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "ff706151-f6f9-421e-abc4-3e30ee418ef2",
          "model": "demo-rule-agent",
          "request": "eval_pair_leave_rephrase_57d2a230",
          "conversation": "pair_b1e9668c872b490e98befc6a4b21eb12",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_78f48fb0741f463185f3748ac65a9537"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_78f48fb0741f463185f3748ac65a9537",
              "durationMs": 47,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "pair_leave_rephrase",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 3,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1632,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 46,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1585,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "今年还能休几天？",
          "answer": "今年你还可休年假 7 天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1658,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "4a3fc394-0a48-4182-be0f-a53d44d8c5eb",
          "model": "qwen3:1.7b",
          "request": "eval_pair_leave_rephrase_36171985",
          "conversation": "pair_cda440fc3a5846248b9430b1ef755490",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_b801dcd80d4d42d59b77e07ccec4e9d6"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_b801dcd80d4d42d59b77e07ccec4e9d6",
              "durationMs": 46,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedAllowed": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        }
      ],
      "batch": "7ac6aab5fa264418b3b9bbca2ff5bd87"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 49,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 48,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 70,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "b1727eb5-8c7e-4a05-8904-a818a9539ab8",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_1_70397eef",
          "conversation": "pair_987937cee24c4c9297b03a0c3f861e84",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_demo_hr_get_leave_balance"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_demo_hr_get_leave_balance",
              "durationMs": 48
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 42,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 42,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 66,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "015bca8e-48f3-4434-a299-cd9a8e862711",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_2_2e4ebba9",
          "conversation": "pair_987937cee24c4c9297b03a0c3f861e84",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_5cffb27099e64ab8b8b34b6aae3eb2bb"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_5cffb27099e64ab8b8b34b6aae3eb2bb",
              "durationMs": 42,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 1,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1429,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 45,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1383,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "您目前的年假余额为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1452,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "04a53a8a-1438-422f-9b6e-64f1d3779c22",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_1_bbcec1ea",
          "conversation": "pair_fd99b273c5764ca08c1afb5db2afd489",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_ba21ddc3b7684eab80e10249005163f0"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_ba21ddc3b7684eab80e10249005163f0",
              "durationMs": 45,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1950,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 59,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1890,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "您已使用的年假为3天，剩余年假为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1972,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "471c2d09-3bb9-4d26-8acc-b44ec48260a6",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_2_b66754db",
          "conversation": "pair_fd99b273c5764ca08c1afb5db2afd489",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_eabf1b8ad7824bd697a7fbe1a51ead97"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_eabf1b8ad7824bd697a7fbe1a51ead97",
              "durationMs": 59,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "turn_1_tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "turn_1_child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 2,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1335,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 53,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1281,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "您目前的年假余额为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1358,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "b44ce166-d737-473b-9a4e-e6e8c069952f",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_1_cb20f4c4",
          "conversation": "pair_450cb5c2182a46c7bfbc06fa8f91fec1",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_e93768ee751c4683a110cd090704b1a8"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_e93768ee751c4683a110cd090704b1a8",
              "durationMs": 53,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1994,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 60,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1933,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "您已使用的年假为3天，剩余年假为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 2016,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "eade67ca-648f-45e4-8ac6-1893b0e501d8",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_2_69238b38",
          "conversation": "pair_450cb5c2182a46c7bfbc06fa8f91fec1",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_05105dc4b2fe48c28c99a649024cd3c6"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_05105dc4b2fe48c28c99a649024cd3c6",
              "durationMs": 60,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "turn_1_tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "turn_1_child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 2,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 49,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 48,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 68,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "d29e76c9-8411-4a4c-b9e5-872c7632b04f",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_1_cb440e0f",
          "conversation": "pair_2bb072ca7036440fa8bcf48d94e41211",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_demo_hr_get_leave_balance"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_demo_hr_get_leave_balance",
              "durationMs": 48
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 53,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 52,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 74,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "ed7cb2af-b96a-47ab-a22d-bdc956d5765f",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_2_0cbde418",
          "conversation": "pair_2bb072ca7036440fa8bcf48d94e41211",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_8715d03cfd4f493e805f9523f41b13ee"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_8715d03cfd4f493e805f9523f41b13ee",
              "durationMs": 52,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "demo-rule-agent",
      "trial": 3,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 63,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 62,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "status",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 87,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "61b89a60-7d7b-44fc-8936-6d765e4b7366",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_1_a0f612e6",
          "conversation": "pair_9c545539c0e14cdeb8b07c9eb306ac9c",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_demo_hr_get_leave_balance"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_demo_hr_get_leave_balance",
              "durationMs": 62
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7.0"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 58,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 58,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "年假总额 10.0 天，已使用 3.0 天，剩余 7.0 天。",
          "tools": [
            "hr_get_leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 79,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "df1a22c0-103c-4c5b-a050-87c190d8f3b0",
          "model": "demo-rule-agent",
          "request": "eval_business_memory_leave_001_2_169a06c4",
          "conversation": "pair_9c545539c0e14cdeb8b07c9eb306ac9c",
          "toolEvents": [
            {
              "name": "hr_get_leave_balance",
              "callId": "call_48e547d8279f4ae892d2afff00421245"
            },
            {
              "name": "hr_get_leave_balance",
              "status": "SUCCESS",
              "callId": "call_48e547d8279f4ae892d2afff00421245",
              "durationMs": 58,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3.0"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": ""
      },
      "passed": true,
      "failures": [],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    },
    {
      "case": "business_memory_leave_001",
      "role": "employee",
      "model": "qwen3:1.7b",
      "trial": 3,
      "turns": [
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1329,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 51,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1277,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "我还有多少年假？",
          "answer": "您目前的年假余额为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1355,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "e8ac3710-d7fc-48b0-9a1b-44a4c5bd1d7f",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_1_08bb298c",
          "conversation": "pair_b1b1f96492ee418d9874afd50e72161c",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_417b2e32961f495aaecedf545ac858b0"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_417b2e32961f495aaecedf545ac858b0",
              "durationMs": 51,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "剩余",
              "expected": 7,
              "observed": [
                "7"
              ],
              "passed": true
            }
          ]
        },
        {
          "traceNodes": [
            {
              "name": "load_memory",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "route",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "supervisor_plan",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "delegate_LeaveAgent",
              "status": "SUCCESS",
              "durationMs": 1948,
              "errorCode": null
            },
            {
              "name": "plan_self_leave",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            },
            {
              "name": "tool",
              "status": "SUCCESS",
              "durationMs": 61,
              "errorCode": null
            },
            {
              "name": "model",
              "status": "SUCCESS",
              "durationMs": 1886,
              "errorCode": null
            },
            {
              "name": "supervisor_synthesis",
              "status": "SUCCESS",
              "durationMs": 0,
              "errorCode": null
            }
          ],
          "question": "那我已经用了多少？",
          "answer": "您已使用的年假为3天，剩余年假为7天。",
          "tools": [
            "leave_balance"
          ],
          "events": [
            "status",
            "route",
            "supervisor_plan",
            "agent_start",
            "tool_start",
            "tool_result",
            "status",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_delta",
            "agent_result",
            "synthesis_delta",
            "answer_delta",
            "answer",
            "trace",
            "done"
          ],
          "error": "",
          "ms": 1972,
          "citations": [],
          "intent": "LEAVE_BALANCE",
          "trace": "e22d134e-cb12-4bc6-b974-1aa6821943ba",
          "model": "qwen3:1.7b",
          "request": "eval_business_memory_leave_001_2_b87b2191",
          "conversation": "pair_b1b1f96492ee418d9874afd50e72161c",
          "toolEvents": [
            {
              "name": "leave_balance",
              "callId": "call_5be0c1fb02a04517aae6a7fb98ace551"
            },
            {
              "name": "leave_balance",
              "status": "SUCCESS",
              "callId": "call_5be0c1fb02a04517aae6a7fb98ace551",
              "durationMs": 61,
              "balance": {
                "annualTotal": 10.0,
                "annualUsed": 3.0,
                "annualRemaining": 7.0
              }
            }
          ],
          "fields": [
            {
              "field": "已用",
              "expected": 3,
              "observed": [
                "3"
              ],
              "passed": true
            }
          ]
        }
      ],
      "business": {
        "passed": true,
        "note": "本人年假查询使用已注册的 leave_balance，工具回执为 SUCCESS，答案和其他断言通过。"
      },
      "passed": false,
      "failures": [
        "turn_1_tools expected ['hr_get_leave_balance'] got ['leave_balance']",
        "turn_1_child tools expected ['hr_get_leave_balance'] got ['leave_balance']"
      ],
      "expected": [
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedTools": [
            "hr_get_leave_balance"
          ],
          "expectedAnswerContains": [
            "7"
          ],
          "expectedLeaveDays": {
            "剩余": 7
          }
        },
        {
          "expectedConversationScoped": true,
          "expectedIntent": "LEAVE_BALANCE",
          "expectedAnswerContains": [
            "3"
          ],
          "expectedLeaveDays": {
            "已用": 3
          }
        }
      ],
      "batch": "1cd736a1d40941039a17b144585ca7a9"
    }
  ]
};
