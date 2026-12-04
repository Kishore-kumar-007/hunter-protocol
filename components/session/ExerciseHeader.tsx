import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { theme } from '@/constants/theme';

interface ExerciseHeaderProps {
  name: string;
  setNumber: number;
  totalSets: number;
  target: string;
}

export function ExerciseHeader({ name, setNumber, totalSets, target }: ExerciseHeaderProps) {
  return (
    <View style={styles.header}>
      <AppText variant="label" muted>
        {`SET ${setNumber} / ${totalSets}`}
      </AppText>
      <AppText variant="title">{name}</AppText>
      <AppText variant="mono" muted>
        {target}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: theme.space.xs,
  },
});
