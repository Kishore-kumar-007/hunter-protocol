import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { theme } from '@/constants/theme';

interface ChoiceProps {
  label: string;
  description?: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
}

export function Choice({ label, description, selected = false, onPress, testID }: ChoiceProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.copy}>
        <AppText variant="mono" style={selected && styles.selectedText}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="body" muted style={styles.description}>
            {description}
          </AppText>
        ) : null}
      </View>
      <AppText variant="label" style={selected ? styles.selectedText : styles.mark}>
        {selected ? 'SET' : '—'}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    alignItems: 'center',
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  selected: {
    borderColor: theme.colors.accent,
  },
  pressed: {
    opacity: 0.75,
  },
  copy: {
    flex: 1,
    paddingRight: theme.space.sm,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  mark: {
    color: theme.colors.muted,
  },
  selectedText: {
    color: theme.colors.accent,
  },
});
