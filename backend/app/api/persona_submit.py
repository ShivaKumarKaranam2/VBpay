from fastapi import APIRouter

from app.schemas.persona import PersonaSubmitRequest, PersonaSubmitResponse
from app.services.persona_service import score_persona

router = APIRouter(prefix="/api", tags=["persona"])


@router.post("/persona/submit", response_model=PersonaSubmitResponse)
def persona_submit(request: PersonaSubmitRequest) -> PersonaSubmitResponse:
    persona, confidence = score_persona(request)
    return PersonaSubmitResponse(persona=persona, confidence=confidence)
