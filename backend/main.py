from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from analyzer import analyze_javascript

app = FastAPI(
    title="BugLens AI",
    description="AI-powered code bug analysis API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CodeRequest(BaseModel):
    code: str
    language: str = "JavaScript"


@app.get("/")
def home():
    return {
        "message": "Welcome to BugLens AI",
        "status": "Backend running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.post("/analyze")
def analyze_code(request: CodeRequest):

    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty"
        )

    if request.language.lower() not in ["javascript", "js"]:
        raise HTTPException(
            status_code=400,
            detail="Currently only JavaScript is supported"
        )

    result = analyze_javascript(request.code)

    return result
  
