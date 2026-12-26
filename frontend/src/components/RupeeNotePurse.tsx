import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { RupeeText } from './RupeeText';

const DENOMINATIONS = [500, 200, 100, 50, 20, 10] as const;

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
    <View style={styles.container}>
      {breakdown.map(({ denomination, count }, index) => (
        <Animated.View
          key={denomination}
          style={[
            styles.note,
            {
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
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  note: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
  },
  noteText: {
    color: '#166534',
    fontWeight: '700',
  },
});
