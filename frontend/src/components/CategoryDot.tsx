import { StyleSheet, View } from 'react-native';

import { tokens } from '../theme/tokens';

export function CategoryDot({
  category,
}: {
  category: keyof typeof tokens.categoryDots;
}) {
  return (
    <View
      accessibilityLabel={`${category} category`}
      style={[styles.dot, { backgroundColor: tokens.categoryDots[category] }]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
