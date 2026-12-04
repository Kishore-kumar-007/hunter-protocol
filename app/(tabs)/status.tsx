import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { type HubData, loadHubData } from '@/db/hub';
import { meritIntoLevel } from '@/lib/merit';

export default function StatusScreen() {
  const [data, setData] = useState<HubData>(() => loadHubData(db));

  useFocusEffect(
    useCallback(() => {
      setData(loadHubData(db));
    }, []),
  );

  if (data.state.kind === 'onboarding') {
    return <Redirect href="/(onboarding)" />;
  }

  const progress = meritIntoLevel(data.totalMerit);
  const percent = Math.min(100, Math.round((progress.into / progress.needed) * 100));
  const stats: [string, number][] = [
    ['Strength', data.stats.strength],
    ['Endurance', data.stats.endurance],
    ['Mobility', data.stats.mobility],
    ['Discipline', data.stats.discipline],
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {'STATUS // CLEARANCE'}
        </AppText>
        <AppText variant="title">{`Clearance ${data.level}`}</AppText>
        <AppText variant="mono" style={styles.accent}>
          {`Tier ${data.tier.tier} — ${data.tier.name}`}
        </AppText>

        <Panel style={styles.panel}>
          <View style={styles.meritRow}>
            <AppText variant="label" muted>
              Merit
            </AppText>
            <AppText variant="mono">{`${progress.into} / ${progress.needed}`}</AppText>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <AppText variant="mono" muted>
            {`${progress.needed - progress.into} to Clearance ${data.level + 1}`}
          </AppText>
        </Panel>

        <View style={styles.grid}>
          {stats.map(([label, value]) => (
            <Panel key={label} style={styles.stat}>
              <AppText variant="label" muted>
                {label}
              </AppText>
              <AppText variant="heading" style={styles.data}>
                {String(value)}
              </AppText>
            </Panel>
          ))}
        </View>

        <Panel style={styles.panel}>
          <AppText variant="label" muted>
            Total Merit
          </AppText>
          <AppText variant="title" style={styles.data}>
            {String(data.totalMerit)}
          </AppText>
        </Panel>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.space.md,
    paddingBottom: theme.space.xl,
    paddingTop: theme.space.xl,
  },
  accent: {
    color: theme.colors.accent,
  },
  data: {
    color: theme.colors.data,
  },
  panel: {
    gap: theme.space.sm,
  },
  meritRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  track: {
    backgroundColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: theme.colors.accent,
    height: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: theme.space.xs,
  },
});
