import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export function ScreenLayout({ children }: { children: ReactNode }) {
  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
});
