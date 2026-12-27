import AsyncStorage from '@react-native-async-storage/async-storage';

export type PendingConfirmation = {
  idempotencyKey: string;
  merchant: string;
  amount: number;
  upiUri: string;
  confirmationState: 'pending' | 'confirmed' | 'cancelled';
  regretCheckAt?: number;
  justification?: string;
};

const KEY = 'vbpay.pending-confirmation';

export async function savePendingConfirmation(
  value: PendingConfirmation,
): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}

export async function loadPendingConfirmation(): Promise<PendingConfirmation | null> {
  const value = await AsyncStorage.getItem(KEY);
  return value ? (JSON.parse(value) as PendingConfirmation) : null;
}

export async function clearPendingConfirmation(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
