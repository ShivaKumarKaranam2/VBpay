const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

export type EvaluateSpendResponse = {
  impulse_probability: number;
  alert_required: boolean;
  reason: string;
  source: 'sarvam_prism' | 'deterministic_fallback';
};

export async function evaluateSpend(input: {
  amount: number;
  dailyBudget: number;
  merchant: string;
  mood: string;
}): Promise<EvaluateSpendResponse> {
  const response = await fetch(`${API_URL}/api/evaluate-spend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: input.amount,
      daily_budget: input.dailyBudget,
      merchant: input.merchant,
      mood: input.mood,
    }),
  });
  if (!response.ok) {
    throw new Error(`Risk evaluation failed (${response.status})`);
  }
  return response.json();
}

export async function createTransaction(input: {
  idempotencyKey: string;
  amount: number;
  merchant: string;
  confirmationState: 'confirmed' | 'cancelled';
}) {
  const response = await fetch(`${API_URL}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idempotency_key: input.idempotencyKey,
      amount: input.amount,
      merchant: input.merchant,
      confirmation_state: input.confirmationState,
    }),
  });
  if (!response.ok) {
    throw new Error(`Transaction logging failed (${response.status})`);
  }
  return response.json();
}
