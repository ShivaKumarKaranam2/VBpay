from fastapi import APIRouter

from app.schemas.voice import VoiceParseRequest, VoiceParseResponse
from app.services.voice_parser import parse_voice_request

router = APIRouter(prefix="/api", tags=["voice"])


@router.post("/voice-parse", response_model=VoiceParseResponse)
async def voice_parse(request: VoiceParseRequest) -> VoiceParseResponse:
    amount, merchant, category = await parse_voice_request(request)
    return VoiceParseResponse(
        amount=amount,
        merchant=merchant,
        category=category,
        parsed=amount is not None or merchant is not None,
    )
