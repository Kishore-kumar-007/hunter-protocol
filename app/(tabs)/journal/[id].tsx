import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SessionSummaryView } from '@/components/recap/SessionSummaryView';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { getSessionDetail, getSessionSummary } from '@/db/sessions';

export default function JournalDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const sessionId = typeof params.id === 'string' ? params.id : '';
  const summary = getSessionSummary(db, sessionId);
  const detail = getSessionDetail(db, sessionId);

  if (!summary) {
    return (
      <Screen>
        <View style={styles.empty}>
          <AppText variant="title">SESSION NOT FOUND</AppText>
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {'JOURNAL // SESSION'}
        </AppText>
        <AppText variant="title">{summary.programDay?.focus ?? 'SESSION RECORD'}</AppText>

        <SessionSummaryView summary={summary} detail={detail} />

        <Button label="Back" variant="ghost" onPress={() => router.back()} />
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
  empty: {
    flex: 1,
    gap: theme.space.lg,
    justifyContent: 'center',
  },
});
