import { useContext } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

export function useSafeInsets() {
  const insets = useContext(SafeAreaInsetsContext);
  return {
    top: Math.max(insets?.top ?? 0, 24),
    bottom: Math.max(insets?.bottom ?? 0, 12),
    left: insets?.left ?? 0,
    right: insets?.right ?? 0,
  };
}
