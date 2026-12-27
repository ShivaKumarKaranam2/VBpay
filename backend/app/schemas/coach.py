from pydantic import BaseModel, Field


class CoachChatRequest(BaseModel):
    message: str = Field(min_length=1)
    persona: str = "neutral"
    deep_plan: bool = False
    wallet_context: dict[str, object] = Field(default_factory=dict)


class CoachChatResponse(BaseModel):
    answer: str
    model: str
