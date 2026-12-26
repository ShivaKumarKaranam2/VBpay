from app.schemas.common import Mood


def deterministic_risk(
    amount: float,
    daily_budget: float,
    mood: Mood,
) -> tuple[float, str]:
    over_budget = amount > daily_budget
    mood_risk = {
        Mood.stressed: 0.20,
        Mood.bored: 0.15,
        Mood.happy: 0.10,
        Mood.hungry: 0.10,
        Mood.needed: 0.05,
    }[mood]
    budget_risk = min(0.85, amount / daily_budget) if daily_budget > 0 else 0.85
    probability = min(1.0, max(0.0, budget_risk * 0.70 + mood_risk))
    reason = "Over daily budget" if over_budget else "Budget and mood evaluation"
    return probability, reason
