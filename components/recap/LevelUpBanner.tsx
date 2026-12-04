import { StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';

interface LevelUpBannerProps {
  level: number;
}

export function LevelUpBanner({ level }: LevelUpBannerProps) {
  return (
    <Panel style={styles.panel}>
      <AppText variant="label" style={styles.eyebrow}>
        Clearance increased
      </AppText>
      <AppText variant="title">{`Clearance ${level}`}</AppText>
      <AppText muted>The System has recorded the new threshold.</AppText>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderColor: theme.colors.accent,
    gap: theme.space.xs,
  },
  eyebrow: {
    color: theme.colors.accent,
  },
});
