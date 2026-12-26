import AsyncStorage from '@react-native-async-storage/async-storage';

type MerchantMemory = {
  merchantUpiId: string;
  repeatVisitCount: number;
};

const KEY = 'vbpay.merchant-memory';

export async function recordMerchantVisit(
  merchantUpiId: string,
): Promise<number> {
  const raw = await AsyncStorage.getItem(KEY);
  const records = raw ? (JSON.parse(raw) as MerchantMemory[]) : [];
  const existing = records.find((record) => record.merchantUpiId === merchantUpiId);
  const repeatVisitCount = (existing?.repeatVisitCount ?? 0) + 1;
  const next = records.filter((record) => record.merchantUpiId !== merchantUpiId);
  next.push({ merchantUpiId, repeatVisitCount });
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return repeatVisitCount;
}
