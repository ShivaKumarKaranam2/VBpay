import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function InstantRiskScreen({
  onEvaluate,
}: {
  onEvaluate: () => void;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Instant risk check</Text>
      <Text style={styles.copy}>
        The app compares this spend with your daily budget and impulse probability.
      </Text>
      <TouchableOpacity testID="evaluate-spend" style={styles.primary} onPress={onEvaluate}>
        <Text style={styles.primaryText}>Evaluate Spend</Text>
      </TouchableOpacity>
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
    fontSize: 28,
    fontWeight: '800',
  },
  copy: {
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
