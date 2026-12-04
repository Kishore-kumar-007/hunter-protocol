import { Platform } from 'react-native';

const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const sans = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' });

export const theme = {
  colors: {
    bg: '#0B0D10',
    surface: '#14181D',
    border: '#2A3138',
    text: '#E8E4DA',
    muted: '#8A9199',
    accent: '#D08A3E',
    accentDim: '#7A4E22',
    data: '#8FD3C7',
    danger: '#C4574A',
    success: '#7FA86A',
  },
  space: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
  },
  type: {
    title: {
      fontFamily: mono,
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: 1,
      fontWeight: '700' as const,
    },
    heading: {
      fontFamily: mono,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: 0.5,
      fontWeight: '700' as const,
    },
    body: {
      fontFamily: sans,
      fontSize: 16,
      lineHeight: 23,
    },
    mono: {
      fontFamily: mono,
      fontSize: 14,
      lineHeight: 20,
    },
    label: {
      fontFamily: mono,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 1.5,
      textTransform: 'uppercase' as const,
    },
  },
} as const;
