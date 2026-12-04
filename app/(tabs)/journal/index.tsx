import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import type { SessionRow } from '@/db/schema';
import { getSessionSummary, listSessions, type SessionSummary } from '@/db/sessions';

interface JournalRow {
  session: SessionRow;
  summary: SessionSummary | null;
}

function loadRows(): JournalRow[] {
  return listSessions(db).map((session) => ({
    session,
    summary: getSessionSummary(db, session.id),
  }));
}

function formatDate(timestamp: number | null): string {
  return timestamp === null ? '—' : new Date(timestamp).toISOString().slice(0, 10);
}

export default function JournalScreen() {
  const router = useRouter();
  const [rows, setRows] = useState<JournalRow[]>(() => loadRows());

  useFocusEffect(
    useCallback(() => {
      setRows(loadRows());
    }, []),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {'JOURNAL // HISTORY'}
        </AppText>
        <AppText variant="title">SESSION LOG</AppText>

        {rows.length === 0 ? (
          <Panel>
            <AppText muted>No completed sessions yet.</AppText>
          </Panel>
        ) : (
          rows.map(({ session, summary }) => (
            <Pressable
              key={session.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/journal/[id]', params: { id: session.id } })}
            >
              <Panel style={styles.row}>
                <AppText variant="label" muted>
                  {formatDate(session.completedAt)}
                </AppText>
                <AppText variant="heading">{summary?.programDay?.focus ?? 'Session'}</AppText>
                <AppText variant="mono" style={styles.accent}>
                  {`Merit ${summary?.meritEarned ?? 0}`}
                </AppText>
              </Panel>
            </Pressable>
          ))
        )}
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
  row: {
    gap: theme.space.xs,
  },
  accent: {
    color: theme.colors.accent,
  },
});
