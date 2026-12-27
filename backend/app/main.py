from fastapi import FastAPI

from app.api.coach_chat import router as coach_chat_router
from app.api.evaluate_spend import router as evaluate_spend_router
from app.api.persona_submit import router as persona_submit_router
from app.api.routes.health import router as health_router
from app.api.statements import router as statements_router
from app.api.transactions import router as transactions_router
from app.api.voice_parse import router as voice_parse_router
from app.core.config import settings
from app.core.init_db import init_db

app = FastAPI(title=settings.app_name)
app.include_router(health_router)
app.include_router(evaluate_spend_router)
app.include_router(transactions_router)
app.include_router(statements_router)
app.include_router(voice_parse_router)
app.include_router(coach_chat_router)
app.include_router(persona_submit_router)

init_db()
