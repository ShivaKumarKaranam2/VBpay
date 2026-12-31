import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { RupeeText } from './RupeeText';
import { tokens } from '../theme/tokens';

const DENOMINATIONS = [500, 200, 100, 50, 20, 10] as const;

const INR_STYLES: Record<number, { bg: string; motif: string }> = {
  500: { bg: '#4B5563', motif: 'Red Fort' },
  200: { bg: '#F97316', motif: 'Sanchi' },
  100: { bg: '#7C3AED', motif: 'Rani Vav' },
  50: { bg: '#0284C7', motif: 'Hampi' },
  20: { bg: '#65A30D', motif: 'Ellora' },
  10: { bg: '#78350F', motif: 'Sun Temple' },
};

export function greedyDenominations(amount: number) {
  let remaining = Math.floor(amount);
  return DENOMINATIONS.map((denomination) => {
    const count = Math.floor(remaining / denomination);
    remaining -= count * denomination;
    return { denomination, count };
  }).filter(({ count }) => count > 0);
}

export function RupeeNotePurse({ amount }: { amount: number }) {
  const animation = useRef(new Animated.Value(0)).current;
  const breakdown = greedyDenominations(amount);

  useEffect(() => {
    animation.setValue(0);
    Animated.timing(animation, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [amount, animation]);

  return (
    <View style={styles.purseShell}>
      <View style={styles.container}>
        {breakdown.map(({ denomination, count }, index) => {
          const noteStyle = INR_STYLES[denomination] ?? { bg: '#4B5563', motif: 'RBI' };
          return (
            <Animated.View
              key={denomination}
              style={[
                styles.note,
                {
                  backgroundColor: noteStyle.bg,
                  opacity: animation,
                  transform: [
                    {
                      translateY: animation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12 + index * 2, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <RupeeText style={styles.noteText}>
                ₹{denomination} × {count}
              </RupeeText>
              <Text style={styles.motif}>{noteStyle.motif}</Text>
            </Animated.View>
          );
        })}
      </View>
      <View style={styles.purseBody}>
        <View style={styles.clasp} />
        <Text style={styles.purseLabel}>VBPAY PURSE • RBI NOTES</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  purseShell: {
    padding: 12,
    borderRadius: 18,
    backgroundColor: tokens.palette.obsidianCard,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
  },
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  note: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  noteText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  motif: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  purseBody: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clasp: {
    width: 24,
    height: 5,
    borderRadius: 99,
    backgroundColor: tokens.palette.emerald,
  },
  purseLabel: {
    color: tokens.palette.violetSoft,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
