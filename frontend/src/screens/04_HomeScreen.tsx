import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';

export function HomeScreen({
  remainingBudget,
  savedByPausing,
  onScan,
}: {
  remainingBudget: number;
  savedByPausing: number;
  onScan: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.label}>Remaining daily budget</Text>
        <RupeeText style={styles.amount}>₹{remainingBudget}</RupeeText>
        <Text style={styles.state}>Green • On track</Text>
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
