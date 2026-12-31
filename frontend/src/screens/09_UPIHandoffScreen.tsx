import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '../components/BottomSheet';
import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';
import type { UpiApp } from '../services/upiHandoff';
import { tokens } from '../theme/tokens';

function getBrandBadge(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('phonepe')) return { color: '#5F259F', short: 'Pe' };
  if (lower.includes('google') || lower.includes('gpay')) return { color: '#2563EB', short: 'G' };
  if (lower.includes('paytm')) return { color: '#0EA5E9', short: 'Pt' };
  if (lower.includes('bhim')) return { color: '#059669', short: 'B' };
  return { color: '#4F46E5', short: name.slice(0, 2).toUpperCase() };
}

export function UPIHandoffScreen({
  apps,
  visible,
  merchant = 'Merchant',
  amount = 0,
  onOpen,
  onClose,
  onSelect,
}: {
  apps: UpiApp[];
  visible: boolean;
  merchant?: string;
  amount?: number;
  onOpen: () => void;
  onClose: () => void;
  onSelect: (packageName: string) => void;
}) {
  const insets = useSafeInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>UPI APP HANDOFF</Text>
        <Text style={styles.title}>Choose a UPI app</Text>
        <RupeeText style={styles.copy}>
          Paying ₹{amount} to {merchant}. Select your payment app below to finish.
        </RupeeText>
      </View>
      <Pressable style={[styles.primary, { bottom: insets.bottom + 20 }]} onPress={onOpen}>
        <Text style={styles.primaryText}>Open UPI Handoff</Text>
      </Pressable>
      <BottomSheet visible={visible} onClose={onClose}>
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetEyebrow}>LOCKED PAYMENT</Text>
            <Text style={styles.sheetTitle}>{merchant}</Text>
          </View>
          {amount > 0 ? (
            <View style={styles.amtPill}>
              <RupeeText style={styles.amtText}>🔒 ₹{amount}</RupeeText>
            </View>
          ) : null}
        </View>
        <ScrollView style={styles.list}>
          {apps.map((app) => {
            const badge = getBrandBadge(app.appName);
            return (
              <Pressable
                key={app.packageName}
                style={styles.appRow}
                onPress={() => onSelect(app.packageName)}
              >
                <View style={[styles.badge, { backgroundColor: badge.color }]}>
                  <Text style={styles.badgeText}>{badge.short}</Text>
                </View>
                <Text style={styles.appText}>{app.appName}</Text>
              </Pressable>
            );
          })}
          <Pressable style={styles.systemRow} onPress={() => onSelect('')}>
            <View style={[styles.badge, { backgroundColor: tokens.palette.phonepeViolet }]}>
              <Text style={styles.badgeText}>UPI</Text>
            </View>
            <Text style={styles.appText}>
              {apps.length ? 'Other / System UPI Apps' : 'Choose Payment App (System UPI)'}
            </Text>
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: tokens.palette.obsidian,
  },
  card: {
    padding: 24,
    borderRadius: 22,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  eyebrow: {
    color: tokens.palette.violetSoft,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: tokens.palette.textPrimary,
  },
  copy: {
    marginTop: 10,
    color: tokens.palette.textMuted,
    lineHeight: 22,
  },
  primary: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: tokens.palette.phonepeViolet,
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetEyebrow: {
    color: tokens.palette.phonepeViolet,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: tokens.palette.inkDark,
  },
  amtPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#EDE9FE',
  },
  amtText: {
    color: tokens.palette.phonepeViolet,
    fontWeight: '800',
    fontSize: 13,
  },
  list: {
    maxHeight: 280,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  systemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: '#EDE9FE',
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },
  appText: {
    fontSize: 15,
    fontWeight: '700',
    color: tokens.palette.inkDark,
    flex: 1,
  },
});
