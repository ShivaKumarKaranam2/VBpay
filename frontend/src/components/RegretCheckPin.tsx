import { StyleSheet, Text, View } from 'react-native';

export function RegretCheckPin() {
  return (
    <View style={styles.pin}>
      <Text style={styles.text}>24-hour regret check pinned</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
  },
  text: {
    color: '#92400E',
    fontWeight: '700',
  },
});
