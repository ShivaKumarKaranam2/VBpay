import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from './storageKeys';

export type LoggedTx = {
  id?: string;
  idempotencyKey?: string;
  amount: number;
  merchant: string;
  category?: string;
  confirmationState?: 'confirmed' | 'cancelled' | 'launched';
  timestamp?: number;
};

export type MerchantMemoryRecord = {
  merchantUpiId: string;
  repeatVisitCount: number;
  category: string;
};

export type RoundUpEntry = {
  amount: number;
  status?: string;
  demoData?: boolean;
  timestamp: number;
};

export type SocialSplitEntry = {
  amount: number;
  settlementState: string;
  timestamp: number;
};

export type AccountData = {
  accountId: string;
  persona: string;
  settings: {
    dailyBudget: number;
    hourlyIncome: number;
    strictMode: boolean;
    primaryGoal: string;
    listenerEnabled: boolean;
  };
  transactions: LoggedTx[];
  merchantMemory: MerchantMemoryRecord[];
  roundUpLedger: RoundUpEntry[];
  socialSplits: SocialSplitEntry[];
};

export const defaultAccountData: AccountData = {
  accountId: 'current-user',
  persona: 'neutral',
  settings: {
    dailyBudget: 100,
    hourlyIncome: 100,
    strictMode: true,
    primaryGoal: 'Coffee to MacBook',
    listenerEnabled: false,
  },
  transactions: [],
  merchantMemory: [],
  roundUpLedger: [],
  socialSplits: [],
};

export async function loadAccountData(): Promise<AccountData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.accountCurrent);
  return raw
    ? ({ ...defaultAccountData, ...JSON.parse(raw) } as AccountData)
    : defaultAccountData;
}

export async function saveAccountData(value: AccountData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.accountCurrent, JSON.stringify(value));
}

export async function clearAccountData(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.accountCurrent);
}

export async function appendAccountTransaction(
  transaction: LoggedTx,
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({
    ...account,
    transactions: [...account.transactions, transaction],
  });
}

export async function saveMerchantMemory(
  merchantMemory: MerchantMemoryRecord[],
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, merchantMemory });
}

export async function saveRoundUpLedger(
  roundUpLedger: RoundUpEntry[],
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, roundUpLedger });
}

export async function saveSocialSplits(
  socialSplits: SocialSplitEntry[],
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, socialSplits });
}
