import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MoodSelector } from '../components/MoodSelector';
import { RupeeNotePurse } from '../components/RupeeNotePurse';
import { RupeeText } from '../components/RupeeText';
import { TimeCostMirror } from '../components/TimeCostMirror';
import { useSafeInsets } from '../hooks/useSafeInsets';
import { tokens } from '../theme/tokens';

const QUICK_AMOUNTS = [50, 150, 250, 480] as const;

export function AmountPurseScreen({
  amount,
  merchant = 'Verified UPI Merchant',
  remainingBudget = 100,
  mood,
  category,
  repeatVisitCount,
  hourlyIncome,
  onAmountChange,
  onMoodChange,
  onCategoryChange,
  onEvaluate,
  onCancelAndSave,
  onBack,
}: {
  amount: number;
  merchant?: string;
  remainingBudget?: number;
  mood: string;
  category: string;
  repeatVisitCount: number;
  hourlyIncome: number;
  onAmountChange: (value: string) => void;
  onMoodChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onEvaluate: () => void;
  onCancelAndSave?: () => void;
  onBack?: () => void;
}) {
  const insets = useSafeInsets();
  const workMinutes = Math.max(
    1,
    Math.round((amount / Math.max(1, hourlyIncome)) * 60),
  );
  const isOverBudget = amount > 0 && amount > remainingBudget;
  const overBy = Math.max(0, amount - remainingBudget);

  return (
    <ScrollView
      style={[styles.container, isOverBudget && styles.containerAlert]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.merchantHeader}>
        <View style={styles.merchantLeft}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to scanner"
              style={styles.backBtn}
              onPress={onBack}
            >
              <Text style={styles.backText}>←</Text>
            </Pressable>
          ) : null}
          <View>
            <Text style={styles.merchantName}>{merchant}</Text>
            <Text style={styles.repeat}>Repeat visit: {repeatVisitCount}</Text>
          </View>
        </View>
        <View style={styles.workBadge}>
          <Text style={styles.workText}>= {workMinutes}m work</Text>
        </View>
      </View>

      <RupeeNotePurse amount={amount} />

      <View
        style={[
          styles.decisionBanner,
          isOverBudget ? styles.decisionRed : styles.decisionNormal,
        ]}
      >
        <RupeeText style={styles.decisionTitle}>
          {isOverBudget
            ? `⚠ Out of budget by ₹${overBy} (₹${remainingBudget} left)`
            : `✓ Within budget (₹${remainingBudget} left today)`}
        </RupeeText>
      </View>

      <View style={styles.iceCard}>
        <Text style={styles.cardLabel}>Enter amount</Text>
        <RupeeText style={styles.amount}>₹{amount}</RupeeText>
        <TextInput
          accessibilityLabel="Payment amount"
          keyboardType="decimal-pad"
          value={amount ? String(amount) : ''}
          placeholder="0"
          placeholderTextColor="#94A3B8"
          onChangeText={onAmountChange}
          style={[styles.input, isOverBudget && styles.inputAlert]}
        />
        <View style={styles.chipRow}>
          {QUICK_AMOUNTS.map((preset) => (
            <Pressable
              key={preset}
              accessibilityRole="button"
              accessibilityLabel={`Set amount ₹${preset}`}
              style={[styles.chip, amount === preset && styles.chipActive]}
              onPress={() => onAmountChange(String(preset))}
            >
              <RupeeText
                style={[styles.chipText, amount === preset && styles.chipTextActive]}
              >
                ₹{preset}
              </RupeeText>
            </Pressable>
          ))}
        </View>
      </View>

      <MoodSelector value={mood} onChange={onMoodChange} />
      <TimeCostMirror amount={amount} hourlyIncome={hourlyIncome} />

      <TextInput
        accessibilityLabel="Merchant category"
        value={category}
        onChangeText={onCategoryChange}
        style={styles.categoryInput}
      />

      {isOverBudget && onCancelAndSave ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cancel and save ₹${amount}`}
          style={styles.saveBtn}
          onPress={onCancelAndSave}
        >
          <RupeeText style={styles.primaryText}>
            Cancel & Save ₹{amount}
          </RupeeText>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isOverBudget ? `Proceed to Pay ₹${amount}` : `Pay ₹${amount}`
        }
        style={[styles.primary, isOverBudget && styles.primaryRed]}
        onPress={onEvaluate}
      >
        <RupeeText style={styles.primaryText}>
          {isOverBudget ? `Proceed to Pay ₹${amount}` : `Pay ₹${amount}`}
        </RupeeText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.palette.obsidian,
  },
  containerAlert: {
    backgroundColor: tokens.palette.crimsonDeep,
  },
  content: {
    padding: 20,
    paddingTop: 48,
    paddingBottom: 36,
  },
  merchantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
    marginBottom: 12,
  },
  merchantLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  merchantName: {
    color: tokens.palette.textPrimary,
    fontWeight: '800',
    fontSize: 14,
  },
  repeat: {
    marginTop: 2,
    color: tokens.palette.violetSoft,
    fontSize: 12,
    fontWeight: '600',
  },
  workBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(123, 63, 228, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.35)',
  },
  workText: {
    color: tokens.palette.violetSoft,
    fontSize: 11,
    fontWeight: '800',
  },
  decisionBanner: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  decisionNormal: {
    backgroundColor: tokens.palette.emeraldTint,
    borderColor: tokens.palette.emeraldBorder,
  },
  decisionRed: {
    backgroundColor: tokens.palette.crimsonTint,
    borderColor: tokens.state.red.color,
  },
  decisionTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  iceCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 20,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  cardLabel: {
    color: tokens.palette.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  amount: {
    marginTop: 4,
    marginBottom: 8,
    fontSize: 34,
    fontWeight: '800',
    color: tokens.palette.inkDark,
  },
  input: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    color: tokens.palette.inkDark,
    fontWeight: '700',
    fontSize: 18,
  },
  inputAlert: {
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.palette.iceChip,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: tokens.palette.phonepeViolet,
  },
  chipText: {
    color: tokens.palette.phonepeViolet,
    fontWeight: '800',
    fontSize: 12,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  categoryInput: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
    backgroundColor: tokens.palette.obsidianCard,
    color: tokens.palette.textPrimary,
    fontWeight: '700',
  },
  saveBtn: {
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: tokens.palette.emerald,
  },
  primary: {
    marginTop: 12,
    padding: 18,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
  },
  primaryRed: {
    backgroundColor: '#DC2626',
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
});
