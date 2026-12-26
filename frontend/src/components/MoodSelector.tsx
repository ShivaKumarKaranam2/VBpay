import { Pressable, StyleSheet, Text, View } from 'react-native';

const moods = ['Stressed', 'Bored', 'Happy', 'Hungry', 'Needed'] as const;

export function MoodSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (mood: string) => void;
}) {
  return (
    <View style={styles.row}>
      {moods.map((mood) => (
        <Pressable
          key={mood}
          style={[styles.chip, value === mood && styles.selected]}
          onPress={() => onChange(mood)}
        >
          <Text style={styles.text}>{mood}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  selected: {
    borderColor: '#16A34A',
    backgroundColor: '#DCFCE7',
  },
  text: {
    color: '#334155',
  },
});
