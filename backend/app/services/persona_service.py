from app.schemas.persona import PersonaSubmitRequest


def score_persona(request: PersonaSubmitRequest) -> tuple[str, float]:
    text = " ".join(request.answers).lower()
    scores = {
        "Impulse Sprinter": sum(word in text for word in ["quick", "impulse", "now"]),
        "Social Spender": sum(word in text for word in ["friends", "social", "group"]),
        "Comfort Buyer": sum(word in text for word in ["comfort", "relief", "easy"]),
        "Balanced Saver": sum(word in text for word in ["save", "plan", "balanced"]),
    }
    persona = max(scores, key=scores.get)
    confidence = min(1.0, max(0.5, scores[persona] / max(1, len(request.answers))))
    return persona, confidence
