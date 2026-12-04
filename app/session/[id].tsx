import * as Haptics from 'expo-haptics';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ExerciseHeader } from '@/components/session/ExerciseHeader';
import { RestTimer } from '@/components/session/RestTimer';
import { SetLogger } from '@/components/session/SetLogger';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { getProfile } from '@/db/profile';
import { completeSession, getSessionDetail, logSet } from '@/db/sessions';
import { displayToKg, kgToDisplay } from '@/lib/units';
import { useSessionStore } from '@/stores/sessionStore';

const ENERGY_CHOICES = [1, 2, 3, 4, 5];
const RPE_CHOICES = [6, 7, 8, 9, 10];

export default function SessionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const sessionId = typeof params.id === 'string' ? params.id : '';
  const profile = getProfile(db);
  const unit = profile?.units ?? 'kg';
  const detail = getSessionDetail(db, sessionId);

  const startRest = useSessionStore((state) => state.startRest);
  const restEndsAt = useSessionStore((state) => state.restEndsAt);

  const [reps, setReps] = useState(8);
  const [load, setLoad] = useState(0);
  const [rpe, setRpe] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setRevision] = useState(0);
  const [showFinish, setShowFinish] = useState(false);
  const [energy, setEnergy] = useState(3);
  const [sessionRpe, setSessionRpe] = useState<number | null>(null);

  const entries = detail?.exercises ?? [];
  let currentIndex = entries.findIndex((entry) => entry.sets.length < entry.prescription.sets);
  const allLogged = entries.length > 0 && currentIndex === -1;
  if (currentIndex === -1 && entries.length > 0) currentIndex = entries.length - 1;
  const current = allLogged ? undefined : entries[currentIndex];

  const currentSetCount = current?.sets.length ?? 0;
  const lastSet = current?.sets[currentSetCount - 1];
  const lastReps = lastSet?.reps ?? current?.prescription.repMin ?? 8;
  const lastLoadKg = lastSet?.loadKg ?? 0;

  useEffect(() => {
    setReps(lastReps);
    setLoad(kgToDisplay(lastLoadKg, unit));
    setRpe(null);
  }, [lastReps, lastLoadKg, unit]);

  function handleLog() {
    if (!current) return;
    setError(null);
    try {
      logSet(db, {
        sessionId,
        exerciseId: current.exercise.id,
        setIndex: current.sets.length,
        reps,
        loadKg: displayToKg(load, unit),
        unit,
        rpe,
        isWarmup: false,
      });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      startRest(current.prescription.restSeconds);
      setRpe(null);
      setRevision((value) => value + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'INVALID_SET');
    }
  }

  function finish() {
    setError(null);
    try {
      completeSession(db, sessionId, { energy, sessionRpe });
      router.replace({ pathname: '/recap', params: { sessionId } });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'SESSION_NOT_FOUND');
    }
  }

  if (!detail) {
    return (
      <Screen>
        <View style={styles.empty}>
          <AppText variant="title">SESSION NOT FOUND</AppText>
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  if (detail.session.status === 'completed') {
    return <Redirect href={{ pathname: '/recap', params: { sessionId } }} />;
  }

  const prescription = current?.prescription;
  const target = prescription
    ? `${prescription.repMin}–${prescription.repMax} reps${
        prescription.targetRpe === null ? '' : ` · RPE ${prescription.targetRpe}`
      }`
    : '';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <AppText variant="label" muted>
            {detail.programDay?.focus ?? 'SESSION'}
          </AppText>
          <Button
            label="Finish"
            variant="ghost"
            onPress={() => setShowFinish(true)}
            testID="session-finish-open"
          />
        </View>

        {current ? (
          <>
            <ExerciseHeader
              name={current.exercise.name}
              setNumber={current.sets.length + 1}
              totalSets={current.prescription.sets}
              target={target}
            />
            <SetLogger
              reps={reps}
              load={load}
              unit={unit}
              rpe={rpe}
              onChangeReps={setReps}
              onChangeLoad={setLoad}
              onChangeRpe={setRpe}
              onLog={handleLog}
            />
            <AppText variant="mono" muted>
              {`Rest ${current.prescription.restSeconds}s after this set.`}
            </AppText>
          </>
        ) : (
          <Panel>
            <AppText>
              {entries.length === 0
                ? 'This session has no prescribed exercises.'
                : 'All prescribed sets are logged.'}
            </AppText>
          </Panel>
        )}

        {restEndsAt !== null && restEndsAt > Date.now() ? <RestTimer endsAt={restEndsAt} /> : null}
        {error ? <AppText style={styles.error}>{error}</AppText> : null}
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={showFinish}
        onRequestClose={() => setShowFinish(false)}
      >
        <View style={styles.backdrop}>
          <Panel style={styles.modal}>
            <AppText variant="heading">FINISH SESSION</AppText>
            <AppText variant="label" muted>
              Energy
            </AppText>
            <View style={styles.chips}>
              {ENERGY_CHOICES.map((choice) => (
                <ChoiceChip
                  key={choice}
                  label={String(choice)}
                  selected={energy === choice}
                  onPress={() => setEnergy(choice)}
                />
              ))}
            </View>
            <AppText variant="label" muted>
              Session RPE
            </AppText>
            <View style={styles.chips}>
              <ChoiceChip
                label="—"
                selected={sessionRpe === null}
                onPress={() => setSessionRpe(null)}
              />
              {RPE_CHOICES.map((choice) => (
                <ChoiceChip
                  key={choice}
                  label={String(choice)}
                  selected={sessionRpe === choice}
                  onPress={() => setSessionRpe(choice)}
                />
              ))}
            </View>
            <Button label="Finish session" onPress={finish} testID="finish-session" />
            <Button label="Cancel" variant="ghost" onPress={() => setShowFinish(false)} />
          </Panel>
        </View>
      </Modal>
    </Screen>
  );
}

interface ChoiceChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

function ChoiceChip({ label, selected, onPress }: ChoiceChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <AppText variant="label" style={selected ? styles.chipTextSelected : styles.chipText}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.space.lg,
    paddingBottom: theme.space.xl,
    paddingTop: theme.space.md,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  empty: {
    flex: 1,
    gap: theme.space.lg,
    justifyContent: 'center',
  },
  error: {
    color: theme.colors.danger,
  },
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    flex: 1,
    justifyContent: 'center',
    padding: theme.space.lg,
  },
  modal: {
    gap: theme.space.md,
    width: '100%',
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
    height: 44,
    justifyContent: 'center',
    minWidth: 48,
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
