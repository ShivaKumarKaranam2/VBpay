import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { MoodSelector } from '../components/MoodSelector';
import { RegretCheckPin } from '../components/RegretCheckPin';
import { RupeeNotePurse } from '../components/RupeeNotePurse';
import { RupeeText } from '../components/RupeeText';
import { TimeCostMirror } from '../components/TimeCostMirror';

export function AmountPurseScreen({
  amount,
  mood,
  category,
  repeatVisitCount,
  hourlyIncome,
  onAmountChange,
  onMoodChange,
  onCategoryChange,
  onEvaluate,
}: {
  amount: number;
  mood: string;
  category: string;
  repeatVisitCount: number;
  hourlyIncome: number;
  onAmountChange: (value: string) => void;
  onMoodChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onEvaluate: () => void;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter amount</Text>
      <TextInput
        accessibilityLabel="Payment amount"
        keyboardType="decimal-pad"
        value={String(amount)}
        onChangeText={onAmountChange}
        style={styles.input}
      />
      <RupeeText style={styles.amount}>₹{amount}</RupeeText>
      <RupeeNotePurse amount={amount} />
      <MoodSelector value={mood} onChange={onMoodChange} />
      <TimeCostMirror amount={amount} hourlyIncome={hourlyIncome} />
      <RegretCheckPin />
      <Text style={styles.repeat}>Repeat visit: {repeatVisitCount}</Text>
      <TextInput
        accessibilityLabel="Merchant category"
        value={category}
        onChangeText={onCategoryChange}
        style={styles.input}
      />
      <Pressable style={styles.primary} onPress={onEvaluate}>
        <Text style={styles.primaryText}>Check Spend Risk</Text>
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
  title: {
    marginBottom: 16,
    fontSize: 28,
    fontWeight: '800',
  },
  input: {
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  amount: {
    marginBottom: 12,
    fontSize: 36,
    fontWeight: '800',
  },
  repeat: {
    marginTop: 12,
    color: '#475569',
  },
  primary: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
});
