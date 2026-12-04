import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState, ScrollView, StyleSheet, View } from 'react-native';
import { MainQuestCard } from '@/components/hub/MainQuestCard';
import { SideQuestCard } from '@/components/hub/SideQuestCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { type ContractAction, getDailyContracts, updateContract } from '@/db/contracts';
import { isoToday, loadHubData } from '@/db/hub';
import { startSession } from '@/db/sessions';
import { contractDate } from '@/lib/contracts';

function hubDayKey(date: Date): string {
  return `${isoToday(date)}:${contractDate(date)}`;
}

function loadHub(now: number = Date.now()) {
  const data = loadHubData(db, isoToday(new Date(now)));
  return {
    data,
    now,
    quests: data.profile ? getDailyContracts(db, data.profile.id, data.stats, now) : [],
  };
}

export default function HubScreen() {
  const router = useRouter();
  const [{ data, now, quests }, setHub] = useState(() => loadHub());

  useFocusEffect(
    useCallback(() => {
      const focusedAt = new Date();
      let loadedDay = hubDayKey(focusedAt);
      setHub(loadHub(focusedAt.getTime()));

      function refresh(at: Date) {
        loadedDay = hubDayKey(at);
        setHub(loadHub(at.getTime()));
      }

      const timer = setInterval(() => {
        const at = new Date();
        if (hubDayKey(at) !== loadedDay) refresh(at);
      }, 1000);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh(new Date());
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, []),
  );

  function handleContract(id: string, action: ContractAction) {
    const at = Date.now();
    updateContract(db, id, action, at);
    setHub(loadHub(at));
  }

  function begin() {
    const state = data.state;
    const day = state.kind === 'main' ? state.day : state.kind === 'rest' ? state.next : null;
    if (!day) return;
    const sessionId = startSession(db, day.id);
    router.push({ pathname: '/session/[id]', params: { id: sessionId } });
  }

  function resume(sessionId: string) {
    router.push({ pathname: '/session/[id]', params: { id: sessionId } });
  }

  if (data.state.kind === 'onboarding') {
    return <Redirect href="/(onboarding)" />;
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <AppText variant="label" muted>
            {'HUNTER PROTOCOL // HUB'}
          </AppText>
          <AppText variant="title">Welcome back, Hunter.</AppText>
          <AppText variant="mono" style={styles.clearance}>
            {`Clearance ${data.level} · Tier ${data.tier.tier} — ${data.tier.name}`}
          </AppText>
          <AppText variant="mono" muted>
            {`Merit ${data.totalMerit} · Strength ${data.stats.strength} · Discipline ${data.stats.discipline}`}
          </AppText>
        </View>

        {data.state.kind === 'main' ? (
          <MainQuestCard
            eyebrow="Main Quest"
            title={data.state.day.focus}
            meta={`${data.state.minutes} min · ${data.state.exerciseCount} exercises`}
            actionLabel="Begin"
            testID="hub-main-quest"
            onAction={begin}
          />
        ) : null}

        {data.state.kind === 'resume' ? (
          <MainQuestCard
            eyebrow="Session in progress"
            title="Resume your quest"
            meta="Logged sets are safe. Pick up where you stopped."
            actionLabel="Resume"
            onAction={() => resume(data.state.kind === 'resume' ? data.state.sessionId : '')}
          />
        ) : null}

        {data.state.kind === 'rest' && data.state.next ? (
          <MainQuestCard
            eyebrow="Recovery"
            title={data.state.next.focus}
            meta="Next session is waiting. Train only if recovered."
            actionLabel="Train anyway"
            onAction={begin}
          />
        ) : null}

        {data.state.kind === 'rest' && !data.state.next ? (
          <Panel style={styles.complete}>
            <AppText variant="label" style={styles.accent}>
              Protocol Complete
            </AppText>
            <AppText muted>
              No sessions left in this program. A new cycle arrives in a later build.
            </AppText>
          </Panel>
        ) : null}

        <SideQuestCard contracts={quests} now={now} onAction={handleContract} />

        <View style={styles.actions}>
          <Button label="Journal" variant="ghost" onPress={() => router.push('/(tabs)/journal')} />
          <Button label="Status" variant="ghost" onPress={() => router.push('/(tabs)/status')} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.space.lg,
    paddingBottom: theme.space.xl,
    paddingTop: theme.space.md,
  },
  head: {
    gap: theme.space.xs,
  },
  clearance: {
    color: theme.colors.accent,
  },
  complete: {
    gap: theme.space.xs,
  },
  accent: {
    color: theme.colors.accent,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.space.sm,
  },
});
