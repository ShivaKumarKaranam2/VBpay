import AsyncStorage from '@react-native-async-storage/async-storage';

export async function clearPrivateData(): Promise<void> {
  await AsyncStorage.multiRemove([
    'vbpay.app-state',
    'vbpay.account.current',
    'vbpay.pending-confirmation',
    'vbpay.merchant-memory',
    'vbpay.savings',
    'vbpay.profile-settings',
  ]);
}
