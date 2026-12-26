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
  try {
    const uri = new URL(value);
    if (uri.protocol !== 'upi:' || uri.hostname !== 'pay') {
      return null;
    }

    const payeeAddress = uri.searchParams.get('pa');
    const payeeName = uri.searchParams.get('pn');
    const currency = uri.searchParams.get('cu');
    const amountValue = uri.searchParams.get('am');
    if (!payeeAddress || !payeeName || currency !== 'INR') {
      return null;
    }

    const amount = amountValue === null ? null : Number(amountValue);
    if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) {
      return null;
    }

    return {
      payeeAddress,
      payeeName,
      amount,
      currency: 'INR',
    };
  } catch {
    return null;
  }
}
