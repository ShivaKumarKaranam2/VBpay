import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { chatWithCoach } from '../services/api';

export function AICoachScreen() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ask Your Wallet</Text>
      <View style={styles.chat}>
        <Text style={styles.answer}>
          {answer || 'Ask about your budget, spending, or savings goal.'}
        </Text>
      </View>
      <TextInput
        accessibilityLabel="Wallet question"
        value={question}
        onChangeText={setQuestion}
        placeholder="Ask your wallet..."
        style={styles.input}
      />
      <Pressable
        style={styles.button}
        onPress={async () => {
          if (!question) {
            setAnswer('Enter a wallet question.');
            return;
          }
          try {
            const response = await chatWithCoach(question, 'neutral', {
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
        }}
      >
        <Text style={styles.buttonText}>Ask Coach</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#F8FAFC' },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  chat: {
    flex: 1,
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  answer: { color: '#334155', lineHeight: 22 },
  input: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  button: { marginTop: 12, padding: 16, borderRadius: 12, backgroundColor: '#16A34A' },
  buttonText: { color: '#FFFFFF', textAlign: 'center', fontWeight: '800' },
});
