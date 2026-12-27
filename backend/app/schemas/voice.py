from pydantic import BaseModel


class VoiceParseRequest(BaseModel):
    text: str = ""
    language: str = "en-IN"
    audio_base64: str | None = None


class VoiceParseResponse(BaseModel):
    amount: float | None = None
    merchant: str | None = None
    category: str | None = None
    parsed: bool
