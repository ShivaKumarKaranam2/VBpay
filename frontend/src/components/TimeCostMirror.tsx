import { StyleSheet, Text, View } from 'react-native';

import { RupeeText } from './RupeeText';
import { tokens } from '../theme/tokens';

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
      <View style={styles.col}>
        <Text style={styles.label}>Time cost</Text>
        <RupeeText style={styles.value}>{hours.toFixed(1)} hours of income</RupeeText>
      </View>
      <View style={styles.col}>
        <Text style={styles.label}>10-year savings mirror</Text>
        <RupeeText style={styles.mirrorValue}>₹{tenYearMirror.toFixed(0)}</RupeeText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  col: {
    flex: 1,
    gap: 4,
  },
  label: {
    color: tokens.palette.inkMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  value: {
    color: tokens.palette.inkDark,
    fontWeight: '800',
    fontSize: 13,
  },
  mirrorValue: {
    color: '#047857',
    fontWeight: '800',
    fontSize: 14,
  },
});
