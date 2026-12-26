import { StyleSheet, Text, View } from 'react-native';

import { RupeeText } from './RupeeText';

export function TimeCostMirror({
  amount,
  hourlyIncome,
}: {
  amount: number;
  hourlyIncome: number;
}) {
  const hours = hourlyIncome > 0 ? amount / hourlyIncome : 0;
  const tenYearMirror = amount * 12 * 10;
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Time cost</Text>
      <RupeeText style={styles.value}>{hours.toFixed(1)} hours of income</RupeeText>
      <Text style={styles.label}>10-year savings mirror</Text>
      <RupeeText style={styles.value}>₹{tenYearMirror.toFixed(0)}</RupeeText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
  },
  label: {
    color: '#475569',
    fontSize: 12,
  },
  value: {
    color: '#0F172A',
    fontWeight: '700',
  },
});
