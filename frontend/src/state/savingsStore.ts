import AsyncStorage from '@react-native-async-storage/async-storage';

export type SavingsState = {
  streak: number;
  skippedSpend: number;
  goalTarget: number;
  goalSaved: number;
  roundUpSaved: number;
  socialSplitOpen: number;
  noSpendDates: string[];
};

const KEY = 'vbpay.savings';

export const defaultSavingsState: SavingsState = {
  streak: 0,
  skippedSpend: 100,
  goalTarget: 100000,
  goalSaved: 25000,
  roundUpSaved: 0,
  socialSplitOpen: 0,
  noSpendDates: [],
};

export async function loadSavingsState(): Promise<SavingsState> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw
    ? ({ ...defaultSavingsState, ...JSON.parse(raw) } as SavingsState)
    : defaultSavingsState;
}

export async function saveSavingsState(value: SavingsState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
