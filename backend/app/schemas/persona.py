from pydantic import BaseModel, Field


class PersonaSubmitRequest(BaseModel):
    answers: list[str] = Field(min_length=1)


class PersonaSubmitResponse(BaseModel):
    persona: str
    confidence: float = Field(ge=0, le=1)
