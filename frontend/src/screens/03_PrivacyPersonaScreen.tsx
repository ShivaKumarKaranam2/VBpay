import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { submitPersona } from '../services/api';
import { tokens } from '../theme/tokens';

const questions = [
  'When a sale appears, do you buy quickly?',
  'Do friends influence your spending?',
  'Do purchases help you feel comfortable?',
  'Do you plan savings before spending?',
  'Which statement feels most like you?',
] as const;

const choices = [
  'Quick impulse now',
  'Friends social group',
  'Comfort relief easy',
  'Save plan balanced',
] as const;

export function PrivacyPersonaScreen({
  onComplete,
}: {
  onComplete: (persona: string) => void;
}) {
  const [card, setCard] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  const choose = (choice: string) => {
    setSelected(choice);
  };
  const next = () => {
    if (!selected) {
      return;
    }
    const nextAnswers = [...answers, selected];
    setAnswers(nextAnswers);
    setSelected('');
    if (card === questions.length - 1) {
      void submitPersona(nextAnswers)
        .then((response) => onComplete(response.persona))
        .catch(() => onComplete('Balanced Saver'));
    } else {
      setCard((value) => value + 1);
    }
  };
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.title}>Your privacy comes first</Text>
      <View style={styles.privacyCard}>
        <Text style={styles.privacyGood}>✓ 100% On-Device Parsing</Text>
        <Text style={styles.copy}>
          Location and payment notification access are optional. If enabled,
          payment notifications are parsed only on this device.
        </Text>
        <Text style={styles.privacyDeny}>✕ Zero OTP or personal SMS access</Text>
      </View>

      <View style={styles.quizCard}>
        <Text style={styles.heading}>
          Money Persona • Card {card + 1} of {questions.length}
        </Text>
        <Text style={styles.question}>{questions[card]}</Text>
        {choices.map((choice) => (
          <Pressable
            key={choice}
            style={[styles.option, selected === choice && styles.selected]}
            onPress={() => choose(choice)}
          >
            <Text
              style={[
                styles.optionText,
                selected === choice && styles.selectedText,
              ]}
            >
              {choice}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={next}>
        <Text style={styles.buttonText}>
          {card === questions.length - 1 ? 'Start VBpay' : 'Next'}
        </Text>
      </Pressable>
      <Pressable onPress={() => onComplete('neutral')}>
        <Text style={styles.skip}>Skip persona quiz</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: tokens.palette.obsidian,
  },
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: tokens.palette.textPrimary,
  },
  privacyCard: {
    marginTop: 12,
    marginBottom: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  privacyGood: {
    color: '#047857',
    fontWeight: '800',
    fontSize: 13,
  },
  copy: {
    marginTop: 6,
    color: tokens.palette.inkMuted,
    lineHeight: 20,
    fontSize: 12,
  },
  privacyDeny: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    color: tokens.palette.inkDark,
    fontWeight: '800',
    fontSize: 12,
  },
  quizCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  heading: {
    marginBottom: 8,
    fontWeight: '700',
    color: tokens.palette.violetSoft,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  question: {
    marginBottom: 12,
    color: tokens.palette.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  option: {
    marginBottom: 8,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  selected: {
    borderColor: tokens.palette.violetBright,
    backgroundColor: 'rgba(123, 63, 228, 0.32)',
  },
  optionText: {
    color: tokens.palette.textPrimary,
    fontWeight: '700',
  },
  selectedText: {
    color: '#FFFFFF',
  },
  button: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  skip: {
    marginTop: 14,
    color: tokens.palette.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
});
