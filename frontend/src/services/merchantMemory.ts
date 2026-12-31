import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  saveMerchantMemory,
  type MerchantMemoryRecord,
} from '../state/accountStore';
import { STORAGE_KEYS } from '../state/storageKeys';

const KEY = STORAGE_KEYS.merchantMemory;

export async function recordMerchantVisit(
  merchantUpiId: string,
): Promise<number> {
  const raw = await AsyncStorage.getItem(KEY);
  const records = raw ? (JSON.parse(raw) as MerchantMemoryRecord[]) : [];
  const existing = records.find((record) => record.merchantUpiId === merchantUpiId);
  const repeatVisitCount = (existing?.repeatVisitCount ?? 0) + 1;
  const next = records.filter((record) => record.merchantUpiId !== merchantUpiId);
  next.push({
    merchantUpiId,
    repeatVisitCount,
    category: existing?.category ?? inferMerchantCategory(merchantUpiId),
  });
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  await saveMerchantMemory(next);
  return repeatVisitCount;
}

export function inferMerchantCategory(merchantUpiId: string): string {
  const value = merchantUpiId.toLowerCase();
  if (/coffee|cafe|food|restaurant/.test(value)) {
    return 'Food';
  }
  if (/travel|metro|cab|uber/.test(value)) {
    return 'Travel';
  }
  if (/shop|mall|store/.test(value)) {
    return 'Shopping';
  }
  return 'Other';
}

export async function saveMerchantCategory(
  merchantUpiId: string,
  category: string,
): Promise<void> {
  const raw = await AsyncStorage.getItem(KEY);
  const records = raw ? (JSON.parse(raw) as MerchantMemoryRecord[]) : [];
  const next = records.map((record) =>
    record.merchantUpiId === merchantUpiId
      ? { ...record, category }
      : record,
  );
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  await saveMerchantMemory(next);
}
