export type ParsedUpiUri = {
  payeeAddress: string;
  payeeName: string;
  amount: number | null;
  currency: 'INR';
};

export function buildUpiUri(input: {
  payeeAddress: string;
  payeeName: string;
  amount: number;
}) {
  const params = new URLSearchParams({
    pa: input.payeeAddress,
    pn: input.payeeName,
    am: input.amount.toFixed(2),
    cu: 'INR',
  });
  return `upi://pay?${params.toString()}`;
}

export function parseUpiUri(value: string): ParsedUpiUri | null {
  const input = value.trim();
  const match = /^upi:\/\/pay(?:\?|$)/i.exec(input);
  if (!match) {
    return null;
  }

  const queryStart = input.indexOf('?');
  if (queryStart < 0) {
    return null;
  }

  const params = new Map<string, string>();
  for (const entry of input.slice(queryStart + 1).split('&')) {
    const separator = entry.indexOf('=');
    const rawKey = separator >= 0 ? entry.slice(0, separator) : entry;
    const rawValue = separator >= 0 ? entry.slice(separator + 1) : '';
    try {
      const key = decodeURIComponent(rawKey.replace(/\+/g, ' ')).toLowerCase();
      const paramValue = decodeURIComponent(rawValue.replace(/\+/g, ' '));
      if (key && !params.has(key)) {
        params.set(key, paramValue);
      }
    } catch {
      return null;
    }
  }

  const payeeAddress = params.get('pa')?.trim();
  if (!payeeAddress || !payeeAddress.includes('@')) {
    return null;
  }

  const currency = (params.get('cu') ?? 'INR').trim().toUpperCase();
  if (currency !== 'INR') {
    return null;
  }

  const payeeName = params.get('pn')?.trim() || payeeAddress;
  const amountValue = params.get('am')?.replace(/,/g, '').trim();
  const amount = amountValue ? Number(amountValue) : null;
  if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) {
    return null;
  }

  return {
    payeeAddress,
    payeeName,
    amount,
    currency: 'INR',
  };
}
