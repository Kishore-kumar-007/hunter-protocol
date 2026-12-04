import Constants from 'expo-constants';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/constants/theme';
import { db } from '@/db/client';
import { getProfile, saveProfile } from '@/db/profile';
import type { ProfileRow } from '@/db/schema';
import type { ProfileInput, Unit } from '@/lib/types';

function toInput(profile: ProfileRow, units: Unit): ProfileInput {
  return {
    goal: profile.goal,
    experience: profile.experience,
    equipment: profile.equipment,
    daysPerWeek: profile.daysPerWeek,
    preferredDays: profile.preferredDays,
    sessionMinutes: profile.sessionMinutes,
    limitations: profile.limitations,
    units,
  };
}

export default function SettingsScreen() {
  const profile = getProfile(db);
  const [unit, setUnit] = useState<Unit>(profile?.units ?? 'kg');

  if (!profile) {
    return <Redirect href="/(onboarding)" />;
  }

  const choose = (next: Unit) => {
    setUnit(next);
    saveProfile(db, toInput(profile, next));
  };

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="label" muted>
          {'SETTINGS // SYSTEM'}
        </AppText>
        <AppText variant="title">CONFIGURATION</AppText>

        <Panel style={styles.panel}>
          <AppText variant="label" muted>
            Units
          </AppText>
          <View style={styles.segment}>
            {(['kg', 'lb'] as Unit[]).map((choice) => (
              <Pressable
                key={choice}
                accessibilityRole="button"
                accessibilityState={{ selected: unit === choice }}
                onPress={() => choose(choice)}
                style={[styles.segmentItem, unit === choice && styles.segmentSelected]}
              >
                <AppText
                  variant="label"
                  style={unit === choice ? styles.segmentTextSelected : styles.segmentText}
                >
                  {choice}
                </AppText>
              </Pressable>
            ))}
          </View>
          <AppText variant="mono" muted>
            Loads are stored in kg and shown in the selected unit.
          </AppText>
        </Panel>

        <Panel style={styles.panel}>
          <AppText variant="label" muted>
            Updates
          </AppText>
          <AppText>Check for updates</AppText>
          <AppText variant="mono" muted>
            Offline build — updates ship with the app.
          </AppText>
        </Panel>

        <Panel style={styles.panel}>
          <AppText variant="label" muted>
            About
          </AppText>
          <AppText>{`Hunter Protocol ${version}`}</AppText>
          <AppText variant="mono" muted>
            Local-first. No account, no ads, no analytics.
          </AppText>
          <AppText variant="mono" muted>
            Code GPL-3.0-or-later · Original art and copy CC BY-SA 4.0
          </AppText>
        </Panel>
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
  panel: {
    gap: theme.space.sm,
  },
  segment: {
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  segmentItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: theme.space.sm,
  },
  segmentSelected: {
    backgroundColor: theme.colors.accent,
  },
  segmentText: {
    color: theme.colors.muted,
  },
  segmentTextSelected: {
    color: theme.colors.bg,
  },
});
