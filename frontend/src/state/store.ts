import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppState = {
  onboardingComplete: boolean;
  persona: string;
};

const KEY = 'vbpay.app-state';

export async function loadAppState(): Promise<AppState> {
  const value = await AsyncStorage.getItem(KEY);
  return value
    ? (JSON.parse(value) as AppState)
    : { onboardingComplete: false, persona: 'neutral' };
}

export async function saveAppState(value: AppState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
