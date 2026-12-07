import subprocess
import json
from pathlib import Path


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
