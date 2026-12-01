import os
from dotenv import load_dotenv

load_dotenv()

DEFAULT_BUILDING_ID = "11111111-1111-1111-1111-111111111111"
DEFAULT_FLOOR_ID = "22222222-2222-2222-2222-222222222200"


class Settings:
    PROJECT_NAME: str = "InsideNav API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017/insidenav")

    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")
    GROQ_BASE_URL: str = os.getenv("GROQ_BASE_URL", "https://api.groq.com/openai/v1")
    AI_TIMEOUT_SECONDS: float = float(os.getenv("AI_TIMEOUT_SECONDS", "8.0"))
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "auto")


settings = Settings()
