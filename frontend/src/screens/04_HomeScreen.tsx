import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';
import { DemoDataBadge } from '../components/DemoDataBadge';

export function HomeScreen({
  remainingBudget,
  dailyBudget = 100,
  savedByPausing,
  onScan,
}: {
  remainingBudget: number;
  dailyBudget?: number;
  savedByPausing: number;
  onScan: () => void;
}) {
  const ratio = dailyBudget > 0 ? remainingBudget / dailyBudget : 0;
  const state =
    ratio > 0.5
      ? { color: '#16A34A', icon: '✓', label: 'On track' }
      : ratio > 0.2
        ? { color: '#D97706', icon: '!', label: 'Caution' }
        : { color: '#DC2626', icon: '×', label: 'Alert' };
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <DemoDataBadge />
        <Text style={styles.label}>Remaining daily budget</Text>
        <RupeeText style={styles.amount}>₹{remainingBudget}</RupeeText>
        <View style={[styles.ring, { borderColor: state.color }]}>
          <Text style={[styles.ringText, { color: state.color }]}>
            {state.icon} {state.label}
          </Text>
        </View>
      </View>
      <RupeeText style={styles.saved}>Saved by Pausing ₹{savedByPausing}</RupeeText>
      <Pressable style={styles.scan} onPress={onScan}>
        <Text style={styles.scanText}>QR Scan</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#DCFCE7',
  },
  label: {
    color: '#166534',
  },
  amount: {
    marginTop: 8,
    fontSize: 42,
    fontWeight: '800',
    color: '#14532D',
  },
  state: {
    marginTop: 8,
    color: '#166534',
    fontWeight: '700',
  },
  ring: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 999,
  },
  ringText: {
    fontWeight: '800',
  },
  saved: {
    marginTop: 24,
    fontSize: 18,
    fontWeight: '700',
  },
  scan: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  scanText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
});
