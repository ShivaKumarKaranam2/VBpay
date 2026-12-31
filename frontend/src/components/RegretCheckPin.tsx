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
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  text: {
    color: '#FDE68A',
    fontWeight: '700',
    fontSize: 12,
  },
});
