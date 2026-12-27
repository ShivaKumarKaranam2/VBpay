import { Pressable, StyleSheet, Text, View } from 'react-native';

export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.mark}>
        <Text style={styles.rupee}>₹</Text>
      </View>
      <Text style={styles.title}>VBpay</Text>
      <Text style={styles.subtitle}>Pause. Decide. Save.</Text>
      <Pressable style={styles.button} onPress={onContinue}>
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#0F172A',
  },
  mark: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 56,
    backgroundColor: '#F59E0B',
  },
  rupee: {
    color: '#FFFFFF',
    fontSize: 72,
    fontWeight: '800',
  },
  title: {
    marginTop: 24,
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 8,
    color: '#CBD5E1',
    fontSize: 18,
  },
  button: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#22C55E',
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
});
