import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { chatWithCoach } from '../services/api';
import { useSafeInsets } from '../hooks/useSafeInsets';
import { tokens } from '../theme/tokens';

const QUICK_CHIPS = ['Food spend?', 'Top leak hour?', 'SIP tip?'] as const;

export function AICoachScreen() {
  const insets = useSafeInsets();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const ask = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setAnswer('Enter a wallet question.');
      return;
    }
    try {
      const response = await chatWithCoach(trimmed, 'neutral', {
        walletContext: {
          daily_budget: 100,
          recent_transactions: [],
          savings_goal: 'Coffee to MacBook',
        },
      });
      setAnswer(response.answer);
    } catch {
      setAnswer('Coach is unavailable. Pause and review your budget.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Ask Your Wallet</Text>
        <View style={styles.modelPill}>
          <Text style={styles.modelText}>sarvam-105b</Text>
        </View>
      </View>

      <View style={styles.chipRow}>
        {QUICK_CHIPS.map((chip) => (
          <Pressable
            key={chip}
            style={styles.chip}
            onPress={() => {
              setQuestion(chip);
              void ask(chip);
            }}
          >
            <Text style={styles.chipText}>{chip}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chat}>
        {question ? (
          <View style={styles.userBubble}>
            <Text style={styles.userText}>{question}</Text>
          </View>
        ) : null}
        <View style={styles.aiBubble}>
          <Text style={styles.answer}>
            {answer || 'Ask about your budget, spending, or savings goal.'}
          </Text>
        </View>
      </View>

      <TextInput
        accessibilityLabel="Wallet question"
        value={question}
        onChangeText={setQuestion}
        placeholder="Ask your wallet..."
        placeholderTextColor={tokens.palette.textMuted}
        style={styles.input}
      />
      <Pressable style={styles.button} onPress={() => void ask(question)}>
        <Text style={styles.buttonText}>Ask Coach</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: tokens.palette.obsidian },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 24, fontWeight: '800', color: tokens.palette.textPrimary },
  modelPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(123, 63, 228, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.35)',
  },
  modelText: {
    color: tokens.palette.violetSoft,
    fontSize: 11,
    fontWeight: '800',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  chipText: {
    color: tokens.palette.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  chat: {
    flex: 1,
    marginTop: 14,
    justifyContent: 'flex-end',
    gap: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: tokens.palette.violetBright,
  },
  userText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  aiBubble: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: tokens.palette.iceGlass,
    borderWidth: 1,
    borderColor: tokens.palette.iceBorder,
  },
  answer: { color: tokens.palette.inkDark, lineHeight: 22, fontSize: 14 },
  input: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
    backgroundColor: tokens.palette.obsidianCard,
    color: tokens.palette.textPrimary,
  },
  button: {
    marginTop: 10,
    padding: 16,
    borderRadius: 14,
    backgroundColor: tokens.palette.violetBright,
  },
  buttonText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
});
