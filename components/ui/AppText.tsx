import type { ReactNode } from 'react';
import type { StyleProp, TextProps, TextStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';
import { theme } from '@/constants/theme';

type Variant = keyof typeof theme.type;

interface AppTextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
}

export function AppText({
  variant = 'body',
  muted = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <Text {...rest} style={[styles.base, theme.type[variant], muted && styles.muted, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: theme.colors.text,
  },
  muted: {
    color: theme.colors.muted,
  },
});
