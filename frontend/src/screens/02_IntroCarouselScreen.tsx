import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
    backgroundColor: '#F8FAFC',
  },
  step: {
    marginBottom: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  card: {
    padding: 28,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0F172A',
  },
  copy: {
    marginTop: 12,
    color: '#475569',
    lineHeight: 24,
  },
  button: {
    marginTop: 24,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
});
