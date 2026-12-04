import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { listExercises, seedExercises } from '@/db/exercises';
import { saveProfile } from '@/db/profile';
import { createProgram } from '@/db/programs';
import { selectTemplate } from '@/lib/programGenerator';
import type { ProfileInput } from '@/lib/types';
import { useOnboardingStore } from '@/stores/onboardingStore';

function missingStep(draft: Partial<ProfileInput>): string | null {
  if (!draft.goal) return '/onboarding/goal';
  if (!draft.experience) return '/onboarding/experience';
  if (!draft.equipment || draft.equipment.length === 0) return '/onboarding/equipment';
  if (draft.daysPerWeek === undefined || draft.sessionMinutes === undefined) {
    return '/onboarding/schedule';
  }
  if (draft.limitations === undefined) return '/onboarding/limitations';
  return null;
}

function toInput(draft: Partial<ProfileInput>): ProfileInput | null {
  if (
    !draft.goal ||
    !draft.experience ||
    !draft.equipment ||
    draft.equipment.length === 0 ||
    draft.daysPerWeek === undefined ||
    draft.sessionMinutes === undefined ||
    draft.limitations === undefined
  ) {
    return null;
  }
  return {
    goal: draft.goal,
    experience: draft.experience,
    equipment: draft.equipment,
    daysPerWeek: draft.daysPerWeek,
    preferredDays: draft.preferredDays ?? [],
    sessionMinutes: draft.sessionMinutes,
    limitations: draft.limitations,
    units: draft.units ?? 'kg',
  };
}

export default function FirstSessionScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const reset = useOnboardingStore((state) => state.reset);
  const [busy, setBusy] = useState(false);
  const missing = missingStep(draft);
  const input = toInput(draft);

  function finish() {
    if (busy) return;
    if (!input || missing) {
      router.replace(missing ?? '/onboarding');
      return;
    }
    setBusy(true);
    saveProfile(db, input);
    seedExercises(db);
    const template = selectTemplate(input);
    const exerciseById = new Map(listExercises(db).map((exercise) => [exercise.id, exercise]));
    createProgram(db, {
      template,
      equipment: input.equipment,
      limitations: input.limitations,
      exerciseById,
    });
    reset();
    router.replace('/(tabs)');
  }

  const rows: [string, string][] = [
    ['Goal', draft.goal ?? '—'],
    ['Experience', draft.experience ?? '—'],
    ['Equipment', draft.equipment?.join(', ') || '—'],
    [
      'Schedule',
      draft.daysPerWeek === undefined
        ? '—'
        : `${draft.daysPerWeek} days · ${draft.sessionMinutes ?? '—'} min`,
    ],
    ['Limits', draft.limitations?.length ? draft.limitations.join(', ') : 'None'],
    ['Units', draft.units ?? 'kg'],
  ];

  return (
    <Screen>
      <View style={styles.content}>
        <AppText variant="label" muted>
          {'CALIBRATION // READY'}
        </AppText>
        <AppText variant="title">CONFIRM PROTOCOL</AppText>
        <AppText muted>
          The System will build your first week. You can change equipment or schedule later.
        </AppText>
        <Panel style={styles.panel}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <AppText variant="label" muted>
                {label}
              </AppText>
              <AppText variant="mono" style={styles.value}>
                {value}
              </AppText>
            </View>
          ))}
        </Panel>
        {missing ? (
          <AppText style={styles.warning}>
            Some calibration data is missing. Return to the step and finish it.
          </AppText>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Button
          label={missing ? 'Return to step' : 'Finish calibration'}
          onPress={finish}
          disabled={busy}
          testID="finish-calibration"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: theme.space.md,
    paddingTop: theme.space.xl,
  },
  panel: {
    gap: theme.space.sm,
    marginTop: theme.space.sm,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  value: {
    flexShrink: 1,
    marginLeft: theme.space.md,
    textAlign: 'right',
  },
  warning: {
    color: theme.colors.danger,
  },
  footer: {
    paddingBottom: theme.space.md,
  },
});
