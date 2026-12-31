import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '../theme/tokens';

export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.mark}>
          <Text style={styles.rupee}>₹</Text>
        </View>
        <Text style={styles.title}>ViramBachatPey</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>VBpay • Smart UPI Guard</Text>
        </View>
        <Text style={styles.subtitle}>
          Pause before you pay.{'\n'}Zero payment blocking.
        </Text>
      </View>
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
    backgroundColor: tokens.palette.obsidian,
  },
  card: {
    width: '100%',
    alignItems: 'center',
    padding: 28,
    borderRadius: 28,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  mark: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: tokens.palette.violetBright,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  rupee: {
    color: '#FFFFFF',
    fontSize: 54,
    fontWeight: '800',
  },
  title: {
    marginTop: 20,
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },
  badge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(123, 63, 228, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.35)',
  },
  badgeText: {
    color: tokens.palette.violetSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 14,
    color: tokens.palette.textMuted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 36,
    padding: 18,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
});
