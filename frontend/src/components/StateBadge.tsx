import { StyleSheet, Text, View } from 'react-native';

import { tokens } from '../theme/tokens';

export function StateBadge({ state }: { state: 'green' | 'amber' | 'red' }) {
  const value = tokens.state[state];
  return (
    <View style={[styles.badge, { borderColor: value.color }]}>
      <Text style={{ color: value.color }}>{value.icon}</Text>
      <Text style={[styles.label, { color: value.color }]}>{value.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 999,
  },
  label: {
    fontWeight: '700',
  },
});
