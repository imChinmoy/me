from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # LLM (Groq)
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    groq_fallback_model: str = "openai/gpt-oss-20b"

    # Vector Store (Qdrant Cloud or self-hosted)
    qdrant_url: str = ""
    qdrant_api_key: str = ""
    qdrant_collection: str = "chinmoy_portfolio"

    # Embeddings (FastEmbed ONNX — lightweight CPU inference)
    embedding_model: str = "BAAI/bge-small-en-v1.5"
    embedding_dim: int = 384

    # Paths
    knowledge_dir: Path = PROJECT_ROOT / "data" / "knowledge"
    resume_dir: Path = PROJECT_ROOT.parent / "frontend" / "public" / "resumes"

    # API
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    default_top_k: int = 4
    max_history_turns: int = 6

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
