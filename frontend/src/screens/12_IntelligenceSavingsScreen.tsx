import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DemoDataBadge } from '../components/DemoDataBadge';
import { RupeeText } from '../components/RupeeText';
import {
  loadSavingsState,
  saveSavingsState,
  type SavingsState,
} from '../state/savingsStore';
import { chatWithCoach } from '../services/api';
import {
  saveRoundUpLedger,
  saveSocialSplits,
} from '../state/accountStore';

export function IntelligenceSavingsScreen() {
  const [streak, setStreak] = useState(0);
  const [skipped, setSkipped] = useState(100);
  const [roundUp, setRoundUp] = useState(0);
  const [split, setSplit] = useState(0);
  const [goalTarget, setGoalTarget] = useState(100000);
  const [goalSaved, setGoalSaved] = useState(25000);
  const [noSpendDates, setNoSpendDates] = useState<string[]>([]);
  const [deepPlan, setDeepPlan] = useState('');
  useEffect(() => {
    void loadSavingsState().then((saved) => {
      setStreak(saved.streak);
      setSkipped(saved.skippedSpend);
      setGoalTarget(saved.goalTarget);
      setGoalSaved(saved.goalSaved);
      setRoundUp(saved.roundUpSaved);
      setSplit(saved.socialSplitOpen);
      setNoSpendDates(saved.noSpendDates);
    });
  }, []);

  const persist = (patch: Partial<SavingsState>) => {
    void loadSavingsState().then((saved) =>
      saveSavingsState({ ...saved, ...patch }),
    );
  };
  const projectedSip = skipped * 12 * 10;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Intelligence & Savings</Text>
      <DemoDataBadge />
      <View style={styles.card}>
        <Text style={styles.cardTitle}>No-Spend Streak</Text>
        <Text style={styles.value}>{streak} days</Text>
        <Text style={styles.note}>
          {noSpendDates.length ? noSpendDates.join(', ') : 'No dates yet'}
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => {
            const next = streak + 1;
            const today = new Date().toISOString().slice(0, 10);
            const dates = [...noSpendDates, today];
            setStreak(next);
            setNoSpendDates(dates);
            persist({ streak: next, noSpendDates: dates });
          }}
        >
          <Text style={styles.buttonText}>Mark Today No-Spend</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Deep SIP / Wealth Plan</Text>
        <Text style={styles.note}>
          {deepPlan || 'Generate a detailed plan using Sarvam 105B.'}
        </Text>
        <Pressable
          style={styles.button}
          onPress={async () => {
            try {
              const response = await chatWithCoach(
                'Create a deep SIP and wealth plan.',
                'Balanced Saver',
                {
                  deepPlan: true,
                  walletContext: {
                    daily_budget: 100,
                    recent_transactions: [],
                    savings_goal: 'Coffee to MacBook',
                  },
                },
              );
              setDeepPlan(response.answer);
            } catch {
              setDeepPlan('Deep plan is unavailable. Try again later.');
            }
          }}
        >
          <Text style={styles.buttonText}>Generate with Sarvam</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Skipped-Spend to SIP</Text>
        <RupeeText style={styles.value}>₹{projectedSip.toFixed(0)} in 10 years</RupeeText>
        <Pressable
          style={styles.button}
          onPress={() => {
            const next = skipped + 50;
            setSkipped(next);
            persist({ skippedSpend: next });
          }}
        >
          <Text style={styles.buttonText}>Add ₹50 Skipped Spend</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Round-Up Shadow Ledger</Text>
        <RupeeText style={styles.value}>₹{roundUp.toFixed(2)} shadow saved</RupeeText>
        <Pressable
          style={styles.button}
          onPress={() => {
            const next = roundUp + 0.5;
            setRoundUp(next);
            persist({ roundUpSaved: next });
            void saveRoundUpLedger([
              {
                amount: 0.5,
                status: 'shadow',
                demoData: true,
                timestamp: Date.now(),
              },
            ]);
          }}
        >
          <Text style={styles.buttonText}>Add Round-Up</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Social Split Tracker</Text>
        <RupeeText style={styles.value}>₹{split.toFixed(2)} open</RupeeText>
        <Pressable
          style={styles.button}
          onPress={() => {
            const next = split + 100;
            setSplit(next);
            persist({ socialSplitOpen: next });
            void saveSocialSplits([
              {
                amount: 100,
                settlementState: 'open',
                timestamp: Date.now(),
              },
            ]);
          }}
        >
          <Text style={styles.buttonText}>Add Social Split</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Coffee to MacBook Goal</Text>
        <Text style={styles.value}>
          {Math.round((goalSaved / goalTarget) * 100)}% complete
        </Text>
        <Text style={styles.note}>
          ₹{goalSaved.toFixed(0)} saved • ₹{(goalTarget - goalSaved).toFixed(0)} remaining
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => {
            const next = Math.min(goalTarget, goalSaved + 5000);
            setGoalSaved(next);
            persist({ goalSaved: next });
          }}
        >
          <Text style={styles.buttonText}>Add Savings Progress</Text>
        </Pressable>
      </View>
      <Text style={styles.note}>Demo projections • not a live bank transfer</Text>
      <Text style={styles.note}>
        SIP assumption: ₹{skipped} monthly, 10 years, illustrative only
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#F8FAFC' },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  card: { marginTop: 16, padding: 20, borderRadius: 16, backgroundColor: '#FFFFFF' },
  cardTitle: { color: '#475569', fontWeight: '700' },
  value: { marginTop: 8, fontSize: 24, fontWeight: '800' },
  button: { marginTop: 12, padding: 14, borderRadius: 12, backgroundColor: '#16A34A' },
  buttonText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '700' },
  note: { marginTop: 16, color: '#64748B', textAlign: 'center' },
});
