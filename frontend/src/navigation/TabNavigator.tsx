import { StyleSheet, Text, View } from 'react-native';

const tabs = ['Home', 'Statements', 'Savings', 'Coach'];

export function TabNavigator() {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <Text key={tab} style={styles.tab}>
          {tab}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  tab: {
    color: '#334155',
    fontWeight: '700',
  },
});
