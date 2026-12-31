const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

let authToken: string | null = null;
const statementCache = new Map<
  string,
  { expiresAt: number; data: { total: number; transactions?: Array<{ id: string; amount: number; merchant: string; category: string }> } }
>();

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs = 6000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (authToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  try {
    return await fetch(url, { ...init, headers, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  retries = 1,
  timeoutMs = 6000,
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, init, timeoutMs);
      if (response.status < 500 || attempt === retries) {
        return response;
      }
    } catch (error) {
      lastError = error;
      if (attempt === retries) {
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
  }
  throw lastError instanceof Error ? lastError : new Error('Network request failed');
}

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
  const response = await fetchWithRetry(`${API_URL}/api/evaluate-spend`, {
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
  const response = await fetchWithRetry(`${API_URL}/api/transactions`, {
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
  statementCache.clear();
  return response.json();
}

export async function fetchStatement(period: string) {
  const cached = statementCache.get(period);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }
  const response = await fetchWithRetry(`${API_URL}/api/statements/${period}`);
  if (!response.ok) {
    throw new Error(`Statement request failed (${response.status})`);
  }
  const data = await response.json();
  statementCache.set(period, { expiresAt: Date.now() + 30_000, data });
  return data;
}

export async function parseVoice(text: string) {
  const response = await fetchWithRetry(`${API_URL}/api/voice-parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language: 'en-IN' }),
  });
  if (!response.ok) {
    throw new Error(`Voice parsing failed (${response.status})`);
  }
  return response.json();
}

export async function parseVoiceAudio(
  audioBase64: string,
  language: string,
) {
  const response = await fetchWithRetry(`${API_URL}/api/voice-parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audio_base64: audioBase64,
      language,
    }),
  });
  if (!response.ok) {
    throw new Error(`Voice STT failed (${response.status})`);
  }
  return response.json();
}

export async function chatWithCoach(
  message: string,
  persona: string,
  options?: {
    deepPlan?: boolean;
    walletContext?: Record<string, unknown>;
  },
) {
  const response = await fetchWithRetry(`${API_URL}/api/coach/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      persona,
      deep_plan: options?.deepPlan ?? false,
      wallet_context: options?.walletContext ?? {},
    }),
  });
  if (!response.ok) {
    throw new Error(`Coach request failed (${response.status})`);
  }
  return response.json();
}

export async function submitPersona(answers: string[]) {
  const response = await fetchWithRetry(`${API_URL}/api/persona/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
  if (!response.ok) {
    throw new Error(`Persona submission failed (${response.status})`);
  }
  return response.json();
}
