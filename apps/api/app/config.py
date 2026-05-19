from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    dataset_path: str = "data/podcast_advice.csv"
    guest_column: str = "Guest Experience / Expert Field"
    quote_column: str = "Advice to Young People"
    cache_backend: str = "memory"
    redis_url: str = "redis://localhost:6379/0"
    frontend_origin: str = "http://localhost:3000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
