import {
  NativeEventEmitter,
  NativeModules,
  Platform,
} from 'react-native';

export type ParsedPaymentNotification = {
  amount: number;
  merchant: string;
  direction: 'debit' | 'credit';
  timestamp: number;
};

const nativeModule = NativeModules.VBpayNotificationListener;

export function openNotificationListenerSettings() {
  if (Platform.OS === 'android' && nativeModule) {
    nativeModule.openSettings();
  }
}

export function subscribeToPaymentNotifications(
  callback: (payment: ParsedPaymentNotification) => void,
) {
  if (Platform.OS !== 'android' || !nativeModule) {
    return () => undefined;
  }
  const emitter = new NativeEventEmitter(nativeModule);
  const subscription = emitter.addListener(
    'VBpayPaymentNotification',
    (payment: object) => callback(payment as ParsedPaymentNotification),
  );
  return () => subscription.remove();
}
