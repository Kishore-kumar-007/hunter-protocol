import { StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';

export function SideQuestCard() {
  return (
    <Panel style={styles.panel}>
      <AppText variant="label" muted>
        Side Quests
      </AppText>
      <AppText muted>Side Quests come online in the next build.</AppText>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: theme.space.xs,
    opacity: 0.6,
  },
});
