import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';

interface MainQuestCardProps {
  eyebrow: string;
  title: string;
  meta: string;
  actionLabel: string;
  actionTestID?: string;
  testID?: string;
  onAction: () => void;
}

export function MainQuestCard({
  eyebrow,
  title,
  meta,
  actionLabel,
  actionTestID = 'begin-quest',
  testID,
  onAction,
}: MainQuestCardProps) {
  return (
    <View testID={testID}>
      <Panel style={styles.panel}>
        <AppText variant="label" style={styles.eyebrow}>
          {eyebrow}
        </AppText>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="mono" muted>
          {meta}
        </AppText>
        <Button label={actionLabel} onPress={onAction} testID={actionTestID} />
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderColor: theme.colors.accentDim,
    gap: theme.space.sm,
  },
  eyebrow: {
    color: theme.colors.accent,
  },
});
