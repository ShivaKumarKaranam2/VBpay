import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryDot } from '../components/CategoryDot';
import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';
import type { LoggedTx } from '../state/accountStore';
import { tokens } from '../theme/tokens';

export function HomeScreen({
  remainingBudget,
  dailyBudget = 100,
  savedByPausing,
  advisorLine,
  transactions = [],
  onScan,
  onNavigateTab,
}: {
  remainingBudget: number;
  dailyBudget?: number;
  savedByPausing: number;
  advisorLine?: string;
  transactions?: LoggedTx[];
  onScan: () => void;
  onNavigateTab?: (tab: 'statements' | 'savings' | 'coach') => void;
}) {
  const insets = useSafeInsets();
  const ratio =
    dailyBudget > 0 ? Math.max(0, Math.min(1, remainingBudget / dailyBudget)) : 0;
  const usedPct = Math.round((1 - ratio) * 100);
  const state =
    ratio > 0.5
      ? { color: tokens.palette.emerald, icon: '✓', label: 'On track' }
      : ratio > 0.2
        ? { color: tokens.palette.amber, icon: '!', label: 'Caution' }
        : { color: '#EF4444', icon: '×', label: 'Alert' };

  const catFor = (cat?: string) => {
    const c = (cat ?? '').toLowerCase();
    if (c.includes('food')) return 'food' as const;
    if (c.includes('travel') || c.includes('transit')) return 'travel' as const;
    if (c.includes('shop')) return 'shopping' as const;
    if (c.includes('bill')) return 'bills' as const;
    return 'other' as const;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greetingSub}>Smart UPI Guard</Text>
            <Text style={styles.greeting}>VBpay Wallet</Text>
          </View>
          <View style={styles.vaultPill}>
            <RupeeText style={styles.vaultText}>
              Saved: ₹{savedByPausing}
            </RupeeText>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <View style={[styles.pctCircle, { borderColor: state.color }]}>
              <Text style={styles.pctText}>{usedPct}%</Text>
              <Text style={styles.pctSub}>used</Text>
            </View>
            <View style={styles.heroMeta}>
              <Text style={styles.label}>Remaining daily budget</Text>
              <RupeeText style={styles.amount}>₹{remainingBudget}</RupeeText>
              <View style={[styles.ring, { borderColor: state.color }]}>
                <Text style={[styles.ringText, { color: state.color }]}>
                  {state.icon} {state.label}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.max(8, usedPct)}%`, backgroundColor: state.color },
              ]}
            />
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sarvam financial advisor insight"
          style={styles.advisorCard}
          onPress={() => onNavigateTab?.('coach')}
        >
          <View style={styles.advisorBadge}>
            <Text style={styles.advisorBadgeText}>SARVAM ADVISOR</Text>
          </View>
          <Text style={styles.advisorText} numberOfLines={2}>
            {advisorLine ||
              'Steady start today — scan any UPI QR to check budget impact in milliseconds.'}
          </Text>
        </Pressable>

        <View style={styles.iceCard}>
          <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
          <View style={styles.quickGrid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quick action Scan QR"
              style={styles.quickItem}
              onPress={onScan}
            >
              <View style={[styles.quickIcon, { backgroundColor: tokens.palette.phonepeViolet }]}>
                <Text style={styles.quickGlyph}>▣</Text>
              </View>
              <Text style={styles.quickText}>Scan QR</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quick action Logs"
              style={styles.quickItem}
              onPress={() => onNavigateTab?.('statements')}
            >
              <View style={[styles.quickIcon, { backgroundColor: tokens.palette.indigo }]}>
                <Text style={styles.quickGlyph}>▤</Text>
              </View>
              <Text style={styles.quickText}>Logs</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quick action Goals"
              style={styles.quickItem}
              onPress={() => onNavigateTab?.('savings')}
            >
              <View style={[styles.quickIcon, { backgroundColor: tokens.palette.emerald }]}>
                <Text style={styles.quickGlyph}>◎</Text>
              </View>
              <Text style={styles.quickText}>Goals</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quick action Coach"
              style={styles.quickItem}
              onPress={() => onNavigateTab?.('coach')}
            >
              <View style={[styles.quickIcon, { backgroundColor: tokens.palette.amber }]}>
                <Text style={styles.quickGlyph}>✦</Text>
              </View>
              <Text style={styles.quickText}>Coach</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.iceCard}>
          <RupeeText style={styles.saved}>
            Saved by Pausing ₹{savedByPausing}
          </RupeeText>
          {transactions.length ? (
            transactions.slice(0, 4).map((tx, idx) => {
              const isSaved = tx.confirmationState === 'cancelled';
              return (
                <View key={tx.id ?? `${tx.merchant}-${idx}`} style={styles.txRow}>
                  <View style={styles.txLeft}>
                    <CategoryDot category={isSaved ? 'saved' : catFor(tx.category)} />
                    <Text style={styles.txName}>
                      {tx.merchant} {isSaved ? '(Saved)' : ''}
                    </Text>
                  </View>
                  <RupeeText
                    style={[styles.txAmt, isSaved && styles.txSavedAmt]}
                  >
                    {isSaved ? `+₹${tx.amount}` : `-₹${tx.amount}`}
                  </RupeeText>
                </View>
              );
            })
          ) : (
            <Text style={styles.emptyTx}>
              No payments logged yet. Tap QR Scan to start.
            </Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="QR Scan"
          style={styles.scan}
          onPress={onScan}
        >
          <Text style={styles.scanText}>QR Scan</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.palette.obsidian,
  },
  content: {
    paddingBottom: 24,
  },
  header: {
    paddingTop: 48,
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: tokens.palette.phonepeViolet,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.18)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  greetingSub: {
    color: tokens.palette.violetSoft,
    fontSize: 12,
    fontWeight: '600',
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  vaultPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.palette.emeraldTint,
    borderWidth: 1,
    borderColor: tokens.palette.emeraldBorder,
  },
  vaultText: {
    color: '#A7F3D0',
    fontSize: 12,
    fontWeight: '800',
  },
  hero: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  pctCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  pctText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  pctSub: {
    color: tokens.palette.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  heroMeta: {
    flex: 1,
  },
  label: {
    color: tokens.palette.violetSoft,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  amount: {
    marginTop: 2,
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  ring: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  ringText: {
    fontWeight: '800',
    fontSize: 11,
  },
  barTrack: {
    marginTop: 14,
    height: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
  },
  body: {
    padding: 20,
    gap: 14,
  },
  advisorCard: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.3)',
  },
  advisorBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.palette.violetTint,
    marginBottom: 6,
  },
  advisorBadgeText: {
    color: tokens.palette.violetSoft,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  advisorText: {
    color: '#F8FAFC',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  iceCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  sectionLabel: {
    color: tokens.palette.inkMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickItem: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGlyph: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  quickText: {
    color: tokens.palette.inkDark,
    fontSize: 11,
    fontWeight: '700',
  },
  saved: {
    fontSize: 16,
    fontWeight: '800',
    color: tokens.palette.inkDark,
    marginBottom: 10,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: 'rgba(15, 23, 42, 0.08)',
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txName: {
    color: tokens.palette.inkDark,
    fontWeight: '700',
    fontSize: 13,
  },
  txAmt: {
    color: tokens.palette.inkDark,
    fontWeight: '800',
    fontSize: 13,
  },
  txSavedAmt: {
    color: tokens.palette.emeraldDeep,
  },
  emptyTx: {
    color: tokens.palette.inkMuted,
    fontSize: 12,
  },
  scan: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
  },
  scanText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
});
