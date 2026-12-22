import json
import sys
from pathlib import Path

import pytest

SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(SRC))
from runner import run  # noqa: E402

PROBLEMS = json.loads((SRC / "problems.json").read_text())


def passed(code, tests):
    report = run(code, tests)
    return bool(report["results"]) and all(r["passed"] for r in report["results"])


@pytest.mark.parametrize("problem", PROBLEMS, ids=lambda p: p["id"])
def test_every_solution_passes_and_every_starter_does_not(problem):
    assert passed(problem["solution"], problem["tests"])
    assert not passed(problem["starter"], problem["tests"])


def test_problems_are_complete():
    assert len({p["id"] for p in PROBLEMS}) == len(PROBLEMS) == 20
    assert all(p["hint"] and p["prompt"] and len(p["tests"]) >= 3 for p in PROBLEMS)


def one(code, call="f()", expected="1"):
    return run(code, [{"call": call, "expected": expected}])


def test_true_is_not_one():
    assert not one("def f(): return 1", expected="True")["results"][0]["passed"]
    assert not one("def f(): return [True]", expected="[1]")["results"][0]["passed"]
    assert one("def f(): return 1.0")["results"][0]["passed"]


def test_syntax_error_has_a_line():
    assert one("x = 1\ndef f(:\n  pass")["error"]["line"] == 2


def test_crash_points_at_the_learners_line():
    result = one("def f():\n    return 1 / 0")["results"][0]
    assert result["error"] == {"message": "ZeroDivisionError: division by zero", "line": 2}


def test_missing_function():
    assert "NameError" in one("x = 1")["results"][0]["error"]["message"]


def test_endless_recursion_is_reported():
    assert "RecursionError" in one("def f(): return f()")["results"][0]["error"]["message"]


def test_print_is_captured_and_cut():
    report = one("print('a' * 9000)\ndef f(): return 1")
    assert report["cut"] and len(report["output"]) == 4000


def test_exit_is_reported():
    assert one("raise SystemExit")["error"]["message"].startswith("SystemExit")


def test_tests_do_not_share_state():
    tests = [{"call": "f(1)", "expected": "[1]"}, {"call": "f(2)", "expected": "[2]"}]
    assert passed("seen = []\ndef f(n):\n    seen.append(n)\n    return seen", tests)
