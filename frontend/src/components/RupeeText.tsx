import { Text, type TextProps } from 'react-native';

import { tokens } from '../theme/tokens';

export function RupeeText({ style, ...props }: TextProps) {
  return (
    <Text
      {...props}
      style={[{ fontVariant: tokens.rupeeText.fontVariant }, style]}
    />
  );
}
