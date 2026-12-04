import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';

interface StepScreenProps {
  step: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  onBack: () => void;
  onContinue: () => void;
  canContinue: boolean;
}

export function StepScreen({
  step,
  title,
  subtitle,
  children,
  onBack,
  onContinue,
  canContinue,
}: StepScreenProps) {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {step}
        </AppText>
        <AppText variant="title">{title}</AppText>
        <AppText muted>{subtitle}</AppText>
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.back}>
          <Button label="Back" variant="ghost" onPress={onBack} testID="onboarding-back" />
        </View>
        <View style={styles.next}>
          <Button
            label="Continue"
            onPress={onContinue}
            disabled={!canContinue}
            testID="onboarding-continue"
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.space.md,
    paddingBottom: theme.space.xl,
    paddingTop: theme.space.xl,
  },
  body: {
    gap: theme.space.sm,
    marginTop: theme.space.md,
  },
  footer: {
    borderColor: theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingTop: theme.space.md,
  },
  back: {
    flex: 1,
    marginRight: theme.space.sm,
  },
  next: {
    flex: 2,
  },
});
