from pydantic import BaseModel


class StatementTransaction(BaseModel):
    id: str
    amount: float
    merchant: str
    category: str
    timestamp: str


class StatementResponse(BaseModel):
    period: str
    total: float
    transactions: list[StatementTransaction]
