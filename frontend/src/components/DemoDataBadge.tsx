import { StyleSheet, Text, View } from 'react-native';

export function DemoDataBadge() {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>DEMO DATA</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3C7',
  },
  text: {
    color: '#92400E',
    fontSize: 11,
    fontWeight: '800',
  },
});
