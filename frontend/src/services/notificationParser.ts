const allowedPackages = new Set([
  'com.phonepe.app',
  'com.google.android.apps.nbu.paisa.user',
  'net.one97.paytm',
  'in.org.npci.upiapp',
]);

export function parsePaymentNotification(
  packageName: string,
  rawText: string,
  timestamp: number,
) {
  if (!allowedPackages.has(packageName)) {
    return null;
  }
  const text = rawText.toLowerCase();
  if (/(\botp\b|one.?time password|verification code)/i.test(text)) {
    return null;
  }
  if (!/\b(debited|credited)\b/i.test(text)) {
    return null;
  }
  const amountMatch = /(?:₹|rs\.?|inr)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i.exec(text);
  if (!amountMatch) {
    return null;
  }
  const merchantMatch =
    /(?:at|to)\s+([a-z0-9 &.-]{2,40})/i.exec(rawText) ??
    /from\s+([a-z0-9 &.-]{2,40})/i.exec(rawText);
  return {
    amount: Number(amountMatch[1].replace(/,/g, '')),
    merchant: merchantMatch?.[1]?.trim() ?? 'Unknown merchant',
    direction: text.includes('debited') ? 'debit' : 'credit',
    timestamp,
  };
}
