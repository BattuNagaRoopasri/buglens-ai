
import subprocess
import json
import sys
import re
from pathlib import Path

from tree_sitter_language_pack import get_parser
from pyflakes.api import check
from pyflakes.reporter import Reporter
from io import StringIO


def analyze_javascript(code: str):
    frontend_path = (
        Path(__file__).resolve().parent.parent / "frontend"
    )

    try:
        result = subprocess.run(
            [
                "npx",
                "--no-install",
                "eslint",
                "--stdin",
                "--stdin-filename",
                "submitted.js",
                "--format",
                "json"
            ],
            input=code,
            capture_output=True,
            text=True,
            cwd=str(frontend_path),
            timeout=30
        )

        if result.returncode not in [0, 1]:
            return {
                "success": False,
                "error": result.stderr.strip() or "ESLint execution failed",
                "bugs": []
            }

        output = json.loads(result.stdout)
        bugs = []

        for file_result in output:
            for issue in file_result.get("messages", []):
                bugs.append({
                    "type": "Error" if issue.get("severity") == 2 else "Warning",
                    "message": issue.get("message", ""),
                    "line": issue.get("line"),
                    "column": issue.get("column"),
                    "rule": issue.get("ruleId")
                })

        return {
            "success": True,
            "language": "JavaScript",
            "total_issues": len(bugs),
            "bugs": bugs
        }

    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "error": "Code analysis timed out",
            "bugs": []
        }

    except FileNotFoundError:
        return {
            "success": False,
            "error": "ESLint or npm was not found",
            "bugs": []
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error),
            "bugs": []
        }


def analyze_python(code: str):
    output = StringIO()
    reporter = Reporter(output, output)

    try:
        total = check(code, "submitted.py", reporter)
        bugs = []

        for line in output.getvalue().splitlines():
            match = re.match(r"submitted\.py:(\d+):\s*(.*)", line)

            if match:
                bugs.append({
                    "type": "Warning",
                    "message": match.group(2),
                    "line": int(match.group(1)),
                    "column": None,
                    "rule": "Pyflakes"
                })

        return {
            "success": True,
            "language": "Python",
            "total_issues": len(bugs),
            "bugs": bugs
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error),
            "bugs": []
        }


def analyze_tree_sitter(code: str, language: str):
    try:
        parser = get_parser(language)

        try:
            tree = parser.parse(code.encode("utf-8"))
        except TypeError:
            tree = parser.parse(code)

        root = tree.root_node
        bugs = []
        stack = [root]

        while stack and len(bugs) < 100:
            node = stack.pop()

            if node.type == "ERROR" or node.is_missing:
                row, column = node.start_point

                bugs.append({
                    "type": "Error",
                    "message": (
                        "Missing syntax element"
                        if node.is_missing
                        else "Syntax error detected"
                    ),
                    "line": row + 1,
                    "column": column + 1,
                    "rule": "Tree-sitter"
                })

            stack.extend(reversed(node.children))

        return {
            "success": True,
            "language": language.capitalize() if language != "cpp" else "C++",
            "total_issues": len(bugs),
            "bugs": bugs
        }

    except Exception as error:
        return {
            "success": False,
            "error": f"Syntax analysis failed: {str(error)}",
            "bugs": []
        }


def analyze_code(code: str, language: str = "JavaScript"):
    language = language.strip().lower()

    if language in ["javascript", "js"]:
        return analyze_javascript(code)

    if language in ["python", "py"]:
        return analyze_python(code)

    if language in ["java"]:
        return analyze_tree_sitter(code, "java")

    if language in ["c"]:
        return analyze_tree_sitter(code, "c")

    if language in ["c++", "cpp", "cxx"]:
        return analyze_tree_sitter(code, "cpp")

    return {
        "success": False,
        "error": "Unsupported programming language",
        "bugs": []
    }
