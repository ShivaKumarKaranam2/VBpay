import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { submitPersona } from '../services/api';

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
    <View style={styles.container}>
      <Text style={styles.title}>Your privacy comes first</Text>
      <Text style={styles.copy}>
        Location and payment notification access are optional. If enabled,
        payment notifications are parsed only on this device.
      </Text>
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
          <Text style={styles.optionText}>{choice}</Text>
        </Pressable>
      ))}
      <Pressable style={styles.button} onPress={next}>
        <Text style={styles.buttonText}>
          {card === questions.length - 1 ? 'Start VBpay' : 'Next'}
        </Text>
      </Pressable>
      <Pressable onPress={() => onComplete('neutral')}>
        <Text style={styles.skip}>Skip persona quiz</Text>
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
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0F172A',
  },
  copy: {
    marginTop: 12,
    marginBottom: 24,
    color: '#475569',
    lineHeight: 22,
  },
  heading: {
    marginBottom: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  question: {
    marginBottom: 16,
    color: '#0F172A',
    fontSize: 20,
    fontWeight: '700',
  },
  option: {
    marginBottom: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  selected: {
    borderColor: '#16A34A',
    backgroundColor: '#DCFCE7',
  },
  optionText: {
    color: '#334155',
    fontWeight: '700',
  },
  button: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#16A34A',
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  skip: {
    marginTop: 16,
    color: '#64748B',
    textAlign: 'center',
  },
});
