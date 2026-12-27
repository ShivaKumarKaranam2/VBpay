import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { RupeeText } from './RupeeText';

export function RedAlert({
  savedAmount,
  onCancel,
  onProceed,
  strictMode = false,
}: {
  savedAmount: number;
  onCancel: () => void;
  onProceed: (justification?: string) => void;
  strictMode?: boolean;
}) {
  const [justification, setJustification] = useState('');
  const note = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(note, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ).start();
  }, [note]);
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>×</Text>
      <Text style={styles.title}>Pause before you pay</Text>
      <Text style={styles.copy}>
        This spend crosses your daily safety limit. You can cancel now or continue
        only if it is an emergency.
      </Text>
      <Animated.Text
        style={[
          styles.flyingNote,
          {
            transform: [
              {
                translateY: note.interpolate({
                  inputRange: [0, 1],
                  outputRange: [24, -24],
                }),
              },
            ],
            opacity: note.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 1, 0],
            }),
          },
        ]}
      >
        ₹
      </Animated.Text>
      <RupeeText style={styles.opportunity}>
        Saving ₹{savedAmount} today can become a future goal.
      </RupeeText>
      {strictMode ? (
        <TextInput
          accessibilityLabel="Emergency justification"
          value={justification}
          onChangeText={setJustification}
          placeholder="Optional emergency / justification"
          style={styles.input}
        />
      ) : null}
      <TouchableOpacity testID="cancel-save" style={styles.primary} onPress={onCancel}>
        <RupeeText style={styles.primaryText}>Cancel & Save ₹{savedAmount}</RupeeText>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.secondary}
        onPress={() => onProceed(strictMode ? justification : undefined)}
      >
        <Text style={styles.secondaryText}>Proceed to Pay</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#FFF1F2',
  },
  icon: {
    fontSize: 56,
    color: '#DC2626',
  },
  title: {
    marginTop: 12,
    fontSize: 30,
    fontWeight: '800',
    color: '#7F1D1D',
  },
  copy: {
    marginTop: 12,
    marginBottom: 28,
    textAlign: 'center',
    color: '#991B1B',
  },
  flyingNote: {
    fontSize: 34,
    color: '#16A34A',
    fontWeight: '800',
  },
  opportunity: {
    marginBottom: 20,
    color: '#7F1D1D',
    textAlign: 'center',
    fontWeight: '700',
  },
  primary: {
    position: 'absolute',
    left: 28,
    right: 28,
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
  secondary: {
    position: 'absolute',
    left: 28,
    right: 28,
    bottom: 108,
    padding: 18,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  secondaryText: {
    color: '#991B1B',
    textAlign: 'center',
    fontWeight: '700',
  },
  input: {
    width: '100%',
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFFFF',
  },
});
