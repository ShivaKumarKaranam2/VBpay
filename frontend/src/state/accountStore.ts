import AsyncStorage from '@react-native-async-storage/async-storage';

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
  transactions: Array<Record<string, unknown>>;
  merchantMemory: Array<Record<string, unknown>>;
  roundUpLedger: Array<Record<string, unknown>>;
  socialSplits: Array<Record<string, unknown>>;
};

const KEY = 'vbpay.account.current';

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
  const raw = await AsyncStorage.getItem(KEY);
  return raw
    ? ({ ...defaultAccountData, ...JSON.parse(raw) } as AccountData)
    : defaultAccountData;
}

export async function saveAccountData(value: AccountData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}

export async function clearAccountData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

export async function appendAccountTransaction(
  transaction: Record<string, unknown>,
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({
    ...account,
    transactions: [...account.transactions, transaction],
  });
}

export async function saveMerchantMemory(
  merchantMemory: Array<Record<string, unknown>>,
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, merchantMemory });
}

export async function saveRoundUpLedger(
  roundUpLedger: Array<Record<string, unknown>>,
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, roundUpLedger });
}

export async function saveSocialSplits(
  socialSplits: Array<Record<string, unknown>>,
): Promise<void> {
  const account = await loadAccountData();
  await saveAccountData({ ...account, socialSplits });
}
