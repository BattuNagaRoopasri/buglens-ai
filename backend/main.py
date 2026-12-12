import os
from groq import Groq
from fixer import fix_code
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from analyzer import analyze_code

app = FastAPI(
    title="BugLens AI",
    description="Multi-language code bug analysis API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


SUPPORTED_LANGUAGES = [
    "javascript",
    "js",
    "python",
    "py",
    "java",
    "c",
    "c++",
    "cpp",
    "cxx"
]


class CodeRequest(BaseModel):
    code: str
    language: str = "JavaScript"

class ChatRequest(BaseModel):
    message: str
    language: str = "General"
    code: str = ""
    
@app.get("/")
def home():
    return {
        "message": "Welcome to BugLens AI",
        "status": "Backend running successfully",
        "supported_languages": [
            "JavaScript",
            "Python",
            "Java",
            "C",
            "C++"
        ]
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.post("/analyze")
def analyze(request: CodeRequest):

    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty"
        )

    if request.language.strip().lower() not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language. Choose JavaScript, Python, Java, C or C++."
        )

    result = analyze_code(
        request.code,
        request.language
    )

    return result
@app.post("/chat")
def chat(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    if len(request.message) > 2000 or len(request.code) > 12000:
        raise HTTPException(
            status_code=400,
            detail="Input is too long"
        )

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="AI chatbot is not configured"
        )

    try:
        client = Groq(api_key=api_key)

        system_prompt = """
        You are Ask BugLens AI, a helpful programming assistant.

        Help users understand code, debug errors, improve performance,
        explain programming concepts and suggest best practices.

        Support JavaScript, Python, Java, C and C++.

        Give clear, beginner-friendly explanations.
        Use code examples when useful.
        Never claim that code is tested unless it actually is.
        """

        user_prompt = f"""
        Programming language: {request.language}

        User's code:
        {request.code if request.code else "No code provided"}

        User's question:
        {request.message}
        """

        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.4,
            max_completion_tokens=1500
        )

        return {
            "success": True,
            "reply": response.choices[0].message.content
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable. Please try again."
        )
@app.post("/fix")
def fix(request: CodeRequest):
    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty"
        )

    if request.language.strip().lower() not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported programming language"
        )

    try:
        result = fix_code(request.code, request.language)
        return {
            "success": True,
            "language": request.language,
            **result
        }

    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI code fixing failed. Please try again."
        )
