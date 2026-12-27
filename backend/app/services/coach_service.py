from openai import AsyncOpenAI

from app.core.config import settings
from app.schemas.coach import CoachChatRequest


async def answer_coach(request: CoachChatRequest) -> tuple[str, str]:
    if settings.sarvam_api_key:
        client = AsyncOpenAI(
            api_key=settings.sarvam_api_key,
            base_url=settings.sarvam_base_url,
        )
        try:
            model = (
                settings.sarvam_deep_plan_model
                if request.deep_plan
                else settings.sarvam_105b_model
            )
            response = await client.chat.completions.create(
                model=model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "Use wallet data only and avoid medical or legal advice."
                        ),
                    },
                    {
                        "role": "user",
                        "content": (
                            f"{request.message}\nWallet context: "
                            f"{request.wallet_context}"
                        ),
                    },
                ],
                tools=[
                    {
                        "type": "function",
                        "function": {
                            "name": "get_daily_budget",
                            "description": "Get the user's current daily budget",
                            "parameters": {"type": "object", "properties": {}},
                        },
                    },
                    {
                        "type": "function",
                        "function": {
                            "name": "get_recent_transactions",
                            "description": "Get the user's recent wallet transactions",
                            "parameters": {"type": "object", "properties": {}},
                        },
                    },
                    {
                        "type": "function",
                        "function": {
                            "name": "get_savings_goal",
                            "description": "Get the user's primary savings goal",
                            "parameters": {"type": "object", "properties": {}},
                        },
                    },
                ],
                tool_choice="auto",
            )
            message = response.choices[0].message
            if message.tool_calls:
                tool_outputs = []
                for tool_call in message.tool_calls:
                    name = tool_call.function.name
                    if name == "get_daily_budget":
                        value = request.wallet_context.get("daily_budget", 0)
                    elif name == "get_recent_transactions":
                        value = request.wallet_context.get("recent_transactions", [])
                    elif name == "get_savings_goal":
                        value = request.wallet_context.get("savings_goal", "")
                    else:
                        value = "Unavailable"
                    tool_outputs.append(
                        {
                            "role": "tool",
                            "tool_call_id": tool_call.id,
                            "content": str(value),
                        }
                    )
                response = await client.chat.completions.create(
                    model=model,
                    messages=[
                        {
                            "role": "system",
                            "content": "Answer from wallet tool data only.",
                        },
                        {"role": "user", "content": request.message},
                        message,
                        *tool_outputs,
                    ],
                )
            return (
                response.choices[0].message.content or "No answer available.",
                model,
            )
        except Exception:
            pass
    return (
        f"Pause before paying. Your {request.persona} persona suggests reviewing "
        f"budget {request.wallet_context.get('daily_budget', 0)}, "
        f"recent transactions {request.wallet_context.get('recent_transactions', [])}, "
        f"and goal {request.wallet_context.get('savings_goal', 'unset')}.",
        "deterministic_coach",
    )
