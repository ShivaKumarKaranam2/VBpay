import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { tokens } from '../theme/tokens';

export function InstantRiskScreen({
  onEvaluate,
}: {
  onEvaluate: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.pulseOuter}>
        <View style={styles.pulseInner}>
          <Text style={styles.pulseText}>AI</Text>
        </View>
      </View>
      <Text style={styles.eyebrow}>SARVAM-PRISM • ZERO-LATENCY ROUTE</Text>
      <Text style={styles.title}>Instant risk check</Text>
      <View style={styles.card}>
        <Text style={styles.copy}>
          The app compares this spend with your daily budget and impulse probability.
        </Text>
        <View style={styles.barTrack}>
          <View style={styles.barFill} />
        </View>
      </View>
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
    alignItems: 'center',
    backgroundColor: tokens.palette.obsidian,
  },
  pulseOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(123, 63, 228, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pulseInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: tokens.palette.violetBright,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  pulseText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  eyebrow: {
    color: tokens.palette.violetSoft,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: tokens.palette.textPrimary,
  },
  card: {
    width: '100%',
    marginTop: 18,
    padding: 18,
    borderRadius: 20,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  copy: {
    color: tokens.palette.textMuted,
    lineHeight: 22,
    textAlign: 'center',
  },
  barTrack: {
    marginTop: 14,
    height: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  barFill: {
    width: '72%',
    height: '100%',
    borderRadius: 99,
    backgroundColor: tokens.palette.amber,
  },
  primary: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: tokens.palette.iceGlass,
  },
  primaryText: {
    color: tokens.palette.inkDark,
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
});
