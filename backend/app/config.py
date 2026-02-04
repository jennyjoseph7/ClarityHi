from pydantic_settings import BaseSettings
from typing import List, Dict
import json


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    BACKEND_CORS_ORIGINS: str = '["http://localhost:5173"]'

    @property
    def cors_origins(self) -> List[str]:
        return json.loads(self.BACKEND_CORS_ORIGINS)

    # API
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "Clarity Hi - Hiring Intelligence Platform"

    # Environment
    ENVIRONMENT: str = "development"

    # Resume Upload
    UPLOAD_DIR: str = "uploads/resumes"
    MAX_RESUME_SIZE_MB: int = 10

    # LLM Configuration
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "mixtral-8x7b-32768"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama2"

    # Skill Normalization Map
    SKILL_SYNONYMS: Dict[str, str] = {
        "react.js": "React",
        "reactjs": "React",
        "js": "JavaScript",
        "javascript": "JavaScript",
        "ts": "TypeScript",
        "typescript": "TypeScript",
        "node": "Node.js",
        "nodejs": "Node.js",
        "node.js": "Node.js",
        "py": "Python",
        "python": "Python",
        "python3": "Python",
        "ml": "Machine Learning",
        "ai": "Artificial Intelligence",
        "css3": "CSS",
        "html5": "HTML",
        "postgres": "PostgreSQL",
        "postgresql": "PostgreSQL",
        "mongo": "MongoDB",
        "mongodb": "MongoDB",
    }

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
