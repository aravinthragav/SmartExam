"""ExamAI Backend — Configuration via pydantic-settings."""

import os
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/examai"

    # JWT
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiry_minutes: int = 1440  # 24 hours

    # AI
    ai_provider: str = "gemini"  # "gemini" or "ollama"
    openai_api_key: str = ""
    gemini_api_key: str = ""
    ollama_api_key: str = ""
    ollama_base_url: str = "https://ollama.com/api"
    ollama_model: str = "llama3"
    ai_model: str = "gemini-1.5-pro"

    # File storage
    upload_dir: str = "./uploads"
    max_file_size_mb: int = 50

    # App
    app_name: str = "ExamAI"
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"

    model_config = {
        "env_file": os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"),
        "env_file_encoding": "utf-8"
    }


@lru_cache
def get_settings() -> Settings:
    return Settings()
