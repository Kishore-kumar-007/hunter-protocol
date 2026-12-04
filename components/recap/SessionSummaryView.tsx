import { StyleSheet, View } from 'react-native';
import { LevelUpBanner } from '@/components/recap/LevelUpBanner';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';
import type { SessionDetail, SessionSummary } from '@/db/sessions';
import { formatLoad } from '@/lib/units';

interface SessionSummaryViewProps {
  summary: SessionSummary;
  detail: SessionDetail | null;
  showLevelUp?: boolean;
}

export function SessionSummaryView({
  summary,
  detail,
  showLevelUp = false,
}: SessionSummaryViewProps) {
  const stats: [string, number][] = [
    ['Strength', summary.stats.strength],
    ['Endurance', summary.stats.endurance],
    ['Mobility', summary.stats.mobility],
    ['Discipline', summary.stats.discipline],
  ];

  return (
    <View style={styles.root}>
      {showLevelUp && summary.levelUp ? <LevelUpBanner level={summary.level} /> : null}

      <Panel style={styles.panel}>
        <AppText variant="label" muted>
          Merit earned
        </AppText>
        <AppText variant="title" style={styles.accent}>
          {`+${summary.meritEarned}`}
        </AppText>
        <AppText variant="mono" muted>
          {`Total ${summary.totalMerit} · Clearance ${summary.level}`}
        </AppText>
      </Panel>

      <View style={styles.statGrid}>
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
          Logged sets
        </AppText>
        {detail && detail.exercises.length > 0 ? (
          detail.exercises.map((entry) => (
            <View key={entry.exercise.id} style={styles.exercise}>
              <AppText variant="heading">{entry.exercise.name}</AppText>
              {entry.sets.length === 0 ? (
                <AppText muted>No sets logged.</AppText>
              ) : (
                entry.sets.map((set) => (
                  <AppText key={set.id} variant="mono" muted>
                    {`Set ${set.setIndex + 1} · ${set.reps} reps · ${formatLoad(set.loadKg, set.unit)}${
                      set.rpe === null ? '' : ` · RPE ${set.rpe}`
                    }`}
                  </AppText>
                ))
              )}
            </View>
          ))
        ) : (
          <AppText muted>No exercise detail available.</AppText>
        )}
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: theme.space.lg,
  },
  panel: {
    gap: theme.space.xs,
  },
  accent: {
    color: theme.colors.accent,
  },
  data: {
    color: theme.colors.data,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: theme.space.xs,
  },
  exercise: {
    gap: theme.space.xs,
    marginTop: theme.space.sm,
  },
});
