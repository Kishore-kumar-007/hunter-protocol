import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SessionSummaryView } from '@/components/recap/SessionSummaryView';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { getSessionDetail, getSessionSummary } from '@/db/sessions';

export default function RecapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sessionId?: string }>();
  const sessionId = typeof params.sessionId === 'string' ? params.sessionId : '';
  const summary = getSessionSummary(db, sessionId);
  const detail = getSessionDetail(db, sessionId);

  if (!summary) {
    return (
      <Screen>
        <View style={styles.empty}>
          <AppText variant="title">SUMMARY NOT FOUND</AppText>
          <Button label="Return to Hub" onPress={() => router.replace('/(tabs)')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {'PROTOCOL // DEBRIEF'}
        </AppText>
        <AppText variant="title" testID="recap-title">
          SESSION COMPLETE
        </AppText>
        <AppText muted>{summary.programDay?.focus ?? 'Training session'}</AppText>

        <SessionSummaryView summary={summary} detail={detail} showLevelUp />

        <Button
          label="Return to Hub"
          testID="recap-return"
          onPress={() => router.replace('/(tabs)')}
        />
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
