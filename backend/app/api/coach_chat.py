from fastapi import APIRouter

from app.schemas.coach import CoachChatRequest, CoachChatResponse
from app.services.coach_service import answer_coach

router = APIRouter(prefix="/api", tags=["coach"])


@router.post("/coach/chat", response_model=CoachChatResponse)
async def coach_chat(request: CoachChatRequest) -> CoachChatResponse:
    answer, model = await answer_coach(request)
    return CoachChatResponse(answer=answer, model=model)
