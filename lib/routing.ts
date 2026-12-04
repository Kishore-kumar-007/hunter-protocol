import type { ProfileRow, ProgramRow } from '@/db/schema';

export type InitialRoute = '/(onboarding)' | '/(onboarding)/first-session' | '/(tabs)';

export function initialRoute(profile: ProfileRow | null, program: ProgramRow | null): InitialRoute {
  if (!profile) return '/(onboarding)';
  if (!program) return '/(onboarding)/first-session';
  return '/(tabs)';
}
