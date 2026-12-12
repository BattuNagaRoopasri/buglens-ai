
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
