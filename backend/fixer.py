
import os
import json
from groq import Groq


def fix_code(code: str, language: str):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("Groq API key is not configured.")

    client = Groq(api_key=api_key)

    prompt = f"""
You are an expert software debugging assistant.

Analyze the following {language} code and correct its bugs.

Rules:
1. Preserve the original functionality.
2. Fix syntax errors, logical errors and common coding mistakes.
3. Do not invent unnecessary features.
4. Return the complete corrected code.
5. Explain the problems and changes simply.
6. If the code is already correct, return it unchanged.

Programming language: {language}

Code:
{code}

Return only valid JSON with these keys:
{{
  "fixed_code": "complete corrected code",
  "explanation": "what was wrong and how it was fixed",
  "changes": ["change 1", "change 2"],
  "has_changes": true
}}
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                "content": "You are a precise code debugging assistant. Return valid JSON only."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
        max_completion_tokens=6000
    )

    result = response.choices[0].message.content
    return json.loads(result)
  
