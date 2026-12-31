import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '../theme/tokens';

const cards = [
  ['Pause before paying', 'See the impact before your money leaves.'],
  ['Understand your habits', 'Turn merchant and mood patterns into clear insight.'],
  ['Save without shame', 'Cancel, proceed, or learn — always stay in control.'],
] as const;

export function IntroCarouselScreen({ onContinue }: { onContinue: () => void }) {
  const [index, setIndex] = useState(0);
  const next = () => {
    if (index === cards.length - 1) {
      onContinue();
    } else {
      setIndex((value) => value + 1);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.step}>Card {index + 1} of {cards.length}</Text>
      <View style={styles.card}>
        <Text style={styles.title}>{cards[index][0]}</Text>
        <Text style={styles.copy}>{cards[index][1]}</Text>
      </View>
      <View style={styles.dots}>
        {cards.map((_, dotIndex) => (
          <View
            key={dotIndex}
            style={[styles.dot, index === dotIndex && styles.dotActive]}
          />
        ))}
      </View>
      <Pressable style={styles.button} onPress={next}>
        <Text style={styles.buttonText}>
          {index === cards.length - 1 ? 'Continue' : 'Next'}
        </Text>
      </Pressable>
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
  step: {
    marginBottom: 12,
    color: tokens.palette.violetSoft,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 1,
  },
  card: {
    padding: 28,
    borderRadius: 24,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: tokens.palette.inkDark,
  },
  copy: {
    marginTop: 12,
    color: tokens.palette.inkMuted,
    lineHeight: 24,
    fontSize: 15,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dotActive: {
    width: 24,
    backgroundColor: tokens.palette.violetBright,
  },
  button: {
    marginTop: 24,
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
