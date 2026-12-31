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
      <View style={styles.topPills}>
        <Text style={styles.pill}>⚠ OVER DAILY PLAN</Text>
        <Text style={styles.pillLight}>YOUR PACE</Text>
      </View>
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
          placeholderTextColor="rgba(255,255,255,0.65)"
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
    backgroundColor: '#7F1D1D',
  },
  topPills: {
    position: 'absolute',
    top: 48,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.35)',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  pillLight: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  icon: {
    fontSize: 56,
    color: '#FCA5A5',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  copy: {
    marginTop: 10,
    color: '#FEE2E2',
    textAlign: 'center',
    lineHeight: 22,
  },
  flyingNote: {
    marginTop: 18,
    fontSize: 40,
    fontWeight: '800',
    color: '#FDE68A',
  },
  opportunity: {
    marginTop: 12,
    color: '#FECACA',
    fontWeight: '700',
    textAlign: 'center',
  },
  input: {
    marginTop: 16,
    width: '100%',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    color: '#FFFFFF',
  },
  primary: {
    marginTop: 24,
    width: '100%',
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#10B981',
  },
  primaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 16,
  },
  secondary: {
    marginTop: 12,
    width: '100%',
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  secondaryText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
  },
});
