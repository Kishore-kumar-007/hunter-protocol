import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { AppText } from '@/components/ui/AppText';
import { Choice } from '@/components/ui/Choice';
import { theme } from '@/constants/theme';
import { useOnboardingStore } from '@/stores/onboardingStore';

const DAY_COUNTS = [2, 3, 4, 5];
const SESSION_MINUTES = [30, 45, 60, 90];
const WEEKDAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
];

export default function ScheduleScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const set = useOnboardingStore((state) => state.set);
  const preferredDays = draft.preferredDays ?? [];

  function toggleDay(day: number) {
    const next = preferredDays.includes(day)
      ? preferredDays.filter((item) => item !== day)
      : [...preferredDays, day];
    set('preferredDays', next);
  }

  function continueToLimitations() {
    set('preferredDays', preferredDays);
    router.push('/onboarding/limitations');
  }

  return (
    <StepScreen
      step="CALIBRATION 04 / 05"
      title="WEEKLY SCHEDULE"
      subtitle="How many days can you train, and when?"
      onBack={() => router.back()}
      onContinue={continueToLimitations}
      canContinue={draft.daysPerWeek !== undefined && draft.sessionMinutes !== undefined}
    >
      <AppText variant="label" muted>
        Days per week
      </AppText>
      {DAY_COUNTS.map((days) => (
        <Choice
          key={days}
          label={`${days} days`}
          selected={draft.daysPerWeek === days}
          onPress={() => set('daysPerWeek', days)}
          testID={`schedule-${days}-days`}
        />
      ))}

      <AppText variant="label" muted style={styles.section}>
        Session length
      </AppText>
      {SESSION_MINUTES.map((minutes) => (
        <Choice
          key={minutes}
          label={`${minutes} minutes`}
          selected={draft.sessionMinutes === minutes}
          onPress={() => set('sessionMinutes', minutes)}
          testID={`schedule-${minutes}-minutes`}
        />
      ))}

      <AppText variant="label" muted style={styles.section}>
        Preferred days (optional)
      </AppText>
      <View style={styles.chips}>
        {WEEKDAYS.map((day) => {
          const selected = preferredDays.includes(day.value);
          return (
            <Pressable
              key={day.value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => toggleDay(day.value)}
              testID={`weekday-${day.value}`}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <AppText variant="label" style={selected ? styles.chipTextSelected : styles.chipText}>
                {day.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: theme.space.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  chip: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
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
