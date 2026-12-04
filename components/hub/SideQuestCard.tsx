import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';
import type { ContractAction } from '@/db/contracts';
import type { ContractRow } from '@/db/schema';

interface SideQuestCardProps {
  contracts: ContractRow[];
  now: number;
  onAction: (id: string, action: ContractAction) => void;
}

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function SideQuestCard({ contracts, now, onAction }: SideQuestCardProps) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [tick, setTick] = useState(now);
  const timerRunning = contracts.some((contract) => contract.startedAt !== null);
  const count = contracts.filter((contract) => contract.completedAt !== null).length;

  useEffect(() => {
    if (!timerRunning) return;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  return (
    <Panel style={styles.panel}>
      <View style={styles.header}>
        <AppText variant="label" muted>
          Side Quests
        </AppText>
        <AppText variant="mono" muted>{`${count} of ${contracts.length} complete`}</AppText>
      </View>
      {contracts.map((quest, index) => {
        const testId = `side-quest-${index + 1}`;
        const completed = quest.completedAt !== null;
        const active = quest.startedAt !== null;
        const runningMs =
          quest.startedAt === null ? 0 : Math.max(0, Math.max(now, tick) - quest.startedAt);
        const elapsed = Math.min(
          quest.targetSeconds,
          Math.floor((quest.elapsedMs + runningMs) / 1000),
        );

        return (
          <View key={quest.id} style={styles.quest}>
            <AppText variant="mono">{quest.title}</AppText>
            <AppText muted>{quest.target}</AppText>
            <AppText
              variant="label"
              style={completed ? styles.complete : styles.reward}
              testID={`${testId}-reward`}
            >
              {completed ? `Complete · +${quest.merit} Merit` : `+${quest.merit} Merit`}
            </AppText>
            {!completed && quest.type === 'movement' ? (
              <AppText variant="mono" style={styles.timer}>
                {`${clock(elapsed)} / ${clock(quest.targetSeconds)}`}
              </AppText>
            ) : null}
            {!completed && confirming === quest.id ? (
              <View style={styles.confirmation}>
                <AppText>{`Mark ${quest.title.toLowerCase()} complete?`}</AppText>
                <View style={styles.actions}>
                  <Button
                    label="Confirm completion"
                    testID={`${testId}-confirm`}
                    onPress={() => {
                      setConfirming(null);
                      onAction(quest.id, 'complete');
                    }}
                  />
                  <Button label="Cancel" variant="ghost" onPress={() => setConfirming(null)} />
                </View>
              </View>
            ) : null}
            {!completed && confirming !== quest.id ? (
              <View style={styles.actions}>
                {quest.type === 'movement' ? (
                  <Button
                    label={active ? 'Stop timer' : 'Start timer'}
                    onPress={() => onAction(quest.id, active ? 'stop' : 'start')}
                    variant="ghost"
                  />
                ) : null}
                <Button
                  label="Mark complete"
                  testID={`${testId}-mark-complete`}
                  variant="ghost"
                  onPress={() => setConfirming(quest.id)}
                />
              </View>
            ) : null}
          </View>
        );
      })}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: theme.space.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quest: {
    borderColor: theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: theme.space.xs,
    paddingTop: theme.space.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
  confirmation: {
    gap: theme.space.xs,
  },
  complete: {
    color: theme.colors.success,
  },
  reward: {
    color: theme.colors.accent,
  },
  timer: {
    color: theme.colors.data,
  },
});
