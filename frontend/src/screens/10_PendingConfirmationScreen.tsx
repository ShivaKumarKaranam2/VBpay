import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';
import { useSafeInsets } from '../hooks/useSafeInsets';
import { tokens } from '../theme/tokens';

export function PendingConfirmationScreen({
  amount,
  merchant,
  status,
  onConfirmed,
  onCancelled,
}: {
  amount: number;
  merchant: string;
  status: string;
  onConfirmed: () => void;
  onCancelled: () => void;
}) {
  const insets = useSafeInsets();
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.iceSheet}>
        <View style={styles.handle} />
        <Text style={styles.eyebrow}>APP RESUME CHECK</Text>
        <RupeeText style={styles.title}>
          Paid ₹{amount} to {merchant}?
        </RupeeText>
        <Text style={styles.copy}>
          Confirm to update your daily remaining budget and Spend Map.
        </Text>
        <Pressable style={styles.primary} onPress={onConfirmed}>
          <Text style={styles.primaryText}>Yes, Log It</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={onCancelled}>
          <Text style={styles.secondaryText}>No, Cancelled</Text>
        </Pressable>
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    backgroundColor: tokens.palette.obsidian,
  },
  iceSheet: {
    padding: 22,
    borderRadius: 28,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 99,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  eyebrow: {
    color: tokens.palette.phonepeViolet,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: tokens.palette.inkDark,
  },
  copy: {
    marginTop: 8,
    marginBottom: 20,
    color: tokens.palette.inkMuted,
    lineHeight: 20,
  },
  primary: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: tokens.palette.emerald,
    marginBottom: 10,
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
  secondary: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
  },
  secondaryText: {
    color: tokens.palette.inkDark,
    textAlign: 'center',
    fontWeight: '700',
  },
  status: {
    marginTop: 14,
    textAlign: 'center',
    color: '#047857',
    fontWeight: '700',
  },
});
