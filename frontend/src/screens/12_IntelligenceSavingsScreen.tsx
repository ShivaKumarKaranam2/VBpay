import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DemoDataBadge } from '../components/DemoDataBadge';
import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';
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
  const insets = useSafeInsets();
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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 12 }]}
    >
      <Text style={styles.title}>Intelligence & Savings</Text>
      <DemoDataBadge />
      <View style={styles.streakCard}>
        <View style={styles.streakHeader}>
          <View>
            <Text style={styles.streakEyebrow}>NO-SPEND STREAK</Text>
            <Text style={styles.streakValue}>{streak} days 🔥</Text>
          </View>
          <View style={styles.dayRow}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
              <View
                key={`${day}-${idx}`}
                style={[styles.dayPill, idx < streak && styles.dayPillActive]}
              >
                <Text
                  style={[styles.dayText, idx < streak && styles.dayTextActive]}
                >
                  {day}
                </Text>
              </View>
            ))}
          </View>
        </View>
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
        <View style={styles.goalTrack}>
          <View
            style={[
              styles.goalFill,
              { width: `${Math.min(100, Math.round((goalSaved / goalTarget) * 100))}%` },
            ]}
          />
        </View>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#0B0D14' },
  container: { flexGrow: 1, padding: 20, paddingBottom: 28, backgroundColor: '#0B0D14' },
  title: { fontSize: 24, fontWeight: '800', color: '#F8FAFC' },
  streakCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#121622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakEyebrow: {
    color: '#6EE7B7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  streakValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  dayRow: {
    flexDirection: 'row',
    gap: 4,
  },
  dayPill: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.45)',
  },
  dayText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
  },
  dayTextActive: {
    color: '#A7F3D0',
  },
  card: {
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#F1F5FF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  cardTitle: { color: '#5F259F', fontWeight: '800', fontSize: 13 },
  value: { marginTop: 6, fontSize: 20, fontWeight: '800', color: '#0F172A' },
  goalTrack: {
    marginTop: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: '#CBD5E1',
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#5F259F',
  },
  button: { marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: '#7B3FE4' },
  buttonText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
  note: { marginTop: 10, color: '#94A3B8', textAlign: 'center', fontSize: 12 },
});
