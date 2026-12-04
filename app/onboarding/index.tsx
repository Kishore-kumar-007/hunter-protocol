import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';

export default function OnboardingIntro() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.content}>
        <AppText variant="label" muted>
          {'HUNTER PROTOCOL // BOOT'}
        </AppText>
        <AppText variant="title">SYSTEM ONLINE</AppText>
        <AppText muted>No account. No audience. The System measures only what you do.</AppText>
        <Panel style={styles.panel}>
          <AppText variant="label" style={styles.accent}>
            CALIBRATION REQUIRED
          </AppText>
          <AppText style={styles.copy}>
            Five short questions. The System builds a program around your equipment, schedule and
            experience. You can change any of it later.
          </AppText>
        </Panel>
      </View>
      <View style={styles.footer}>
        <Button
          label="Begin calibration"
          onPress={() => router.push('/onboarding/goal')}
          testID="onboarding-begin"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: theme.space.md,
    justifyContent: 'center',
  },
  panel: {
    gap: theme.space.sm,
    marginTop: theme.space.lg,
  },
  accent: {
    color: theme.colors.accent,
  },
  copy: {
    marginTop: theme.space.xs,
  },
  footer: {
    paddingBottom: theme.space.md,
  },
});
