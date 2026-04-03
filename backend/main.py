"""ExamAI Backend — FastAPI Application Entry Point."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from config import get_settings
from limiter import limiter

# Import all models so SQLAlchemy registers them
from models.school import School  # noqa: F401
from models.user import User  # noqa: F401
from models.academic import AcademicYear, Class, Section, Subject  # noqa: F401
from models.textbook import Textbook, Chapter, Lesson  # noqa: F401
from models.exam import Exam, Question, MarkingScheme  # noqa: F401
from models.paper import GeneratedPaper  # noqa: F401
from models.submission import StudentSubmission, ExtractedAnswer  # noqa: F401
from models.evaluation import AIEvaluation, TeacherOverride  # noqa: F401
from models.grading_job import GradingJob  # noqa: F401
from models.system import Subscription, AuditLog, APIKey  # noqa: F401

# Import routers
from routers import auth, system, textbooks, classes, subjects, exams, submissions, evaluations, generate_paper, analytics, academic_years, students, faculty

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle."""
    print(f"🚀 {settings.app_name} Backend starting ({settings.app_env})")
    yield
    print(f"🛑 {settings.app_name} Backend shutting down")


# limiter defined in limiter.py
app = FastAPI(
    title=f"{settings.app_name} API",
    description="AI-powered school exam paper correction platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    # Content-Security-Policy could be added here too, but needs careful configuration
    return response

# CORS
origins = [o.strip() for o in settings.cors_origins.split(",")] + ["http://127.0.0.1:3000", "http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
import os
if not os.path.exists(settings.upload_dir):
    os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# Register routers under /api/v1
API_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(classes.router, prefix=API_PREFIX)
app.include_router(subjects.router, prefix=API_PREFIX)
app.include_router(textbooks.router, prefix=API_PREFIX)
app.include_router(exams.router, prefix=API_PREFIX)
app.include_router(submissions.router, prefix=API_PREFIX)
app.include_router(evaluations.router, prefix=API_PREFIX)
app.include_router(analytics.router, prefix=API_PREFIX)
app.include_router(generate_paper.router, prefix=API_PREFIX)
app.include_router(academic_years.router, prefix=API_PREFIX)
app.include_router(students.router, prefix=API_PREFIX)
app.include_router(faculty.router, prefix=API_PREFIX)
@app.post("/api/v1/evaluations/evaluate-mock")
async def evaluate_mock(req: dict):
    from services.ai_service import evaluate_answer
    result = await evaluate_answer(
        question_text=req["question"],
        model_answer=req["model_answer"],
        student_answer=req["student_answer"],
        max_marks=req["max_marks"],
        leniency=req.get("leniency", "Standard")
    )
    return result

@app.get("/")
async def root():
    return {
        "app": settings.app_name,
        "version": "1.0.0",
        "docs": "/docs",
        "api_prefix": API_PREFIX,
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "env": settings.app_env}
