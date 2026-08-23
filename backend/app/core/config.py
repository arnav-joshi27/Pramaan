from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Pramaan"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True

    DATABASE_URL: str

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    BACKEND_CORS_ORIGINS: Annotated[list[str], NoDecode] = []

    PUBLIC_VERIFICATION_BASE_URL: str | None = None
    BLOCKCHAIN_RPC_URL: str | None = None
    BLOCKCHAIN_NETWORK: str | None = None
    BLOCKCHAIN_PRIVATE_KEY: str | None = None
    BLOCKCHAIN_CONTRACT_ADDRESS: str | None = None
    BOOTSTRAP_ADMIN_TOKEN: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            raw = value.strip()
            # Accept a JSON-style list too, e.g.
            #   BACKEND_CORS_ORIGINS=["http://localhost:5173","http://127.0.0.1:5173"]
            # in addition to the plain comma-separated form. Without this, a
            # value written with brackets/quotes gets comma-split verbatim
            # and produces broken origins like '["http://localhost:5173"',
            # which silently disables CORS for every real origin.
            if raw.startswith("[") and raw.endswith("]"):
                import json

                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, list):
                        return [str(origin).strip() for origin in parsed if str(origin).strip()]
                except ValueError:
                    pass
            # Plain comma-separated form; also strip stray quotes/brackets
            # per-item in case of partial/malformed input.
            return [
                origin.strip().strip("[]").strip("'\"")
                for origin in raw.split(",")
                if origin.strip().strip("[]").strip("'\"")
            ]
        return value


settings = Settings()
