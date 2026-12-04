import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { theme } from '@/constants/theme';
import { useSessionStore } from '@/stores/sessionStore';

interface RestTimerProps {
  endsAt: number;
}

export function RestTimer({ endsAt }: RestTimerProps) {
  const clearRest = useSessionStore((state) => state.clearRest);
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remaining <= 0) clearRest();
  }, [remaining, clearRest]);

  if (remaining <= 0) return null;

  return (
    <Panel style={styles.panel}>
      <AppText variant="label" muted>
        Rest
      </AppText>
      <AppText variant="title" style={styles.time}>
        {`${remaining}s`}
      </AppText>
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center',
    gap: theme.space.xs,
  },
  time: {
    color: theme.colors.data,
  },
});
