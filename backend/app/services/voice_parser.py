import base64
import io
import re

from openai import AsyncOpenAI

from app.core.config import settings
from app.schemas.voice import VoiceParseRequest


def parse_voice(
    request: VoiceParseRequest,
) -> tuple[float | None, str | None, str | None]:
    text = request.text
    amount_match = re.search(
        r"(?:₹|rs\.?|rupees?)\s*([0-9][0-9,]*(?:\.[0-9]+)?)",
        text,
        re.I,
    )
    amount = float(amount_match.group(1).replace(",", "")) if amount_match else None
    merchant_match = re.search(
        r"(?:at|from)\s+([a-zA-Z][a-zA-Z0-9 &-]{1,40})",
        text,
        re.I,
    )
    merchant = merchant_match.group(1).strip() if merchant_match else None
    category = "food" if re.search(r"coffee|food|lunch|dinner", text, re.I) else None
    return amount, merchant, category


async def parse_voice_request(
    request: VoiceParseRequest,
) -> tuple[float | None, str | None, str | None]:
    if request.audio_base64 and settings.sarvam_api_key:
        client = AsyncOpenAI(
            api_key=settings.sarvam_api_key,
            base_url=settings.sarvam_base_url,
        )
        try:
            audio = io.BytesIO(base64.b64decode(request.audio_base64))
            audio.name = "voice.wav"
            response = await client.audio.transcriptions.create(
                model=settings.sarvam_stt_model,
                file=audio,
                language=request.language,
            )
            transcript = response.text
            fallback_request = VoiceParseRequest(
                text=transcript,
                language=request.language,
            )
            return parse_voice(fallback_request)
        except Exception:
            pass
    return parse_voice(request)
