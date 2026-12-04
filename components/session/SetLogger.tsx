import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';

interface SetLoggerProps {
  reps: number;
  load: number;
  unit: 'kg' | 'lb';
  rpe: number | null;
  onChangeReps: (reps: number) => void;
  onChangeLoad: (load: number) => void;
  onChangeRpe: (rpe: number | null) => void;
  onLog: () => void;
}

const RPE_CHOICES = [6, 7, 8, 9, 10];

export function SetLogger({
  reps,
  load,
  unit,
  rpe,
  onChangeReps,
  onChangeLoad,
  onChangeRpe,
  onLog,
}: SetLoggerProps) {
  const loadStep = unit === 'kg' ? 2.5 : 5;

  function stepLoad(delta: number) {
    onChangeLoad(Math.max(0, Math.round((load + delta) * 10) / 10));
  }

  return (
    <Panel style={styles.panel}>
      <View style={styles.row}>
        <AppText variant="label" muted>
          Reps
        </AppText>
        <View style={styles.stepper}>
          <StepButton label="−" onPress={() => onChangeReps(Math.max(1, reps - 1))} />
          <AppText variant="title" style={styles.value}>
            {reps}
          </AppText>
          <StepButton label="+" onPress={() => onChangeReps(Math.min(100, reps + 1))} />
        </View>
      </View>

      <View style={styles.row}>
        <AppText variant="label" muted>
          Load
        </AppText>
        <View style={styles.stepper}>
          <StepButton label="−" onPress={() => stepLoad(-loadStep)} />
          <AppText variant="title" style={styles.value}>
            {`${load} ${unit}`}
          </AppText>
          <StepButton label="+" onPress={() => stepLoad(loadStep)} />
        </View>
      </View>

      <View style={styles.rpeRow}>
        <AppText variant="label" muted>
          RPE
        </AppText>
        <View style={styles.chips}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: rpe === null }}
            onPress={() => onChangeRpe(null)}
            style={[styles.chip, rpe === null && styles.chipSelected]}
          >
            <AppText
              variant="label"
              style={rpe === null ? styles.chipTextSelected : styles.chipText}
            >
              —
            </AppText>
          </Pressable>
          {RPE_CHOICES.map((choice) => (
            <Pressable
              key={choice}
              accessibilityRole="button"
              accessibilityState={{ selected: rpe === choice }}
              onPress={() => onChangeRpe(choice)}
              style={[styles.chip, rpe === choice && styles.chipSelected]}
            >
              <AppText
                variant="label"
                style={rpe === choice ? styles.chipTextSelected : styles.chipText}
              >
                {choice}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <Button label="Log Set" onPress={onLog} testID="log-set" />
    </Panel>
  );
}

interface StepButtonProps {
  label: string;
  onPress: () => void;
}

function StepButton({ label, onPress }: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
    >
      <AppText variant="heading" style={styles.stepLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: theme.space.lg,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.space.md,
  },
  value: {
    minWidth: 96,
    textAlign: 'center',
  },
  stepButton: {
    alignItems: 'center',
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  stepLabel: {
    color: theme.colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  rpeRow: {
    gap: theme.space.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  chip: {
    alignItems: 'center',
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    justifyContent: 'center',
    minWidth: 44,
    paddingHorizontal: theme.space.sm,
  },
  chipSelected: {
    borderColor: theme.colors.accent,
  },
  chipText: {
    color: theme.colors.muted,
  },
  chipTextSelected: {
    color: theme.colors.accent,
  },
});
