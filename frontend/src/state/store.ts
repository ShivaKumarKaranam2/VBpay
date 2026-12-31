import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from './storageKeys';

export type AppState = {
  onboardingComplete: boolean;
  persona: string;
};

export async function loadAppState(): Promise<AppState> {
  const value = await AsyncStorage.getItem(STORAGE_KEYS.appState);
  return value
    ? (JSON.parse(value) as AppState)
    : { onboardingComplete: false, persona: 'neutral' };
}

export async function saveAppState(value: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.appState, JSON.stringify(value));
}
