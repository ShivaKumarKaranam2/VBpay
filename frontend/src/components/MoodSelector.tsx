import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tokens } from '../theme/tokens';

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
      {moods.map((mood) => {
        const active = value === mood;
        return (
          <Pressable
            key={mood}
            style={[styles.chip, active && styles.selected]}
            onPress={() => onChange(mood)}
          >
            <Text style={[styles.text, active && styles.selectedText]}>{mood}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.palette.glassBorder,
    backgroundColor: tokens.palette.obsidianCard,
  },
  selected: {
    borderColor: tokens.palette.violetSoft,
    backgroundColor: 'rgba(123, 63, 228, 0.35)',
  },
  text: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  selectedText: {
    color: '#FFFFFF',
  },
});
