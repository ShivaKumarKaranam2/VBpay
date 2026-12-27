import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RupeeText } from '../components/RupeeText';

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
  return (
    <View style={styles.container}>
      <RupeeText style={styles.title}>
        Paid ₹{amount} to {merchant}?
      </RupeeText>
      <Pressable style={styles.primary} onPress={onConfirmed}>
        <Text style={styles.primaryText}>Yes, Log It</Text>
      </Pressable>
      <Pressable style={styles.secondary} onPress={onCancelled}>
        <Text style={styles.secondaryText}>No, Cancelled</Text>
      </Pressable>
      {status ? <Text style={styles.status}>{status}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    marginBottom: 24,
    fontSize: 28,
    fontWeight: '800',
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
  secondary: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 108,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  secondaryText: {
    color: '#991B1B',
    textAlign: 'center',
    fontWeight: '700',
  },
  status: {
    marginTop: 16,
    textAlign: 'center',
  },
});
