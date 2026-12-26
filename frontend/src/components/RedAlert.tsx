import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function RedAlert({
  savedAmount,
  onCancel,
  onProceed,
}: {
  savedAmount: number;
  onCancel: () => void;
  onProceed: () => void;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>×</Text>
      <Text style={styles.title}>Pause before you pay</Text>
      <Text style={styles.copy}>
        This spend crosses your daily safety limit. You can cancel now or continue
        only if it is an emergency.
      </Text>
      <TouchableOpacity testID="cancel-save" style={styles.primary} onPress={onCancel}>
        <Text style={styles.primaryText}>Cancel & Save ₹{savedAmount}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} onPress={onProceed}>
        <Text style={styles.secondaryText}>Proceed to Pay</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#FFF1F2',
  },
  icon: {
    fontSize: 56,
    color: '#DC2626',
  },
  title: {
    marginTop: 12,
    fontSize: 30,
    fontWeight: '800',
    color: '#7F1D1D',
  },
  copy: {
    marginTop: 12,
    marginBottom: 28,
    textAlign: 'center',
    color: '#991B1B',
  },
  primary: {
    width: '100%',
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
    width: '100%',
    padding: 18,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  secondaryText: {
    color: '#991B1B',
    textAlign: 'center',
    fontWeight: '700',
  },
});
