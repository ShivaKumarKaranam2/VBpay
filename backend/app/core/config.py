from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "VBpay API"
    database_url: str = "sqlite:///./vbpay.db"
    sarvam_api_key: str = ""
    sarvam_base_url: str = "https://api.sarvam.ai/v1"
    sarvam_prism_model: str = "sarvam-prism"
    sarvam_105b_model: str = "sarvam-105b"
    sarvam_deep_plan_model: str = "sarvam-105b"
    sarvam_stt_model: str = "sarvam-stt"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
