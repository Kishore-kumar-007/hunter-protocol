import type { ProfileRow, ProgramDayRow, SessionRow } from '@/db/schema';

export type HubState =
  | { kind: 'onboarding' }
  | { kind: 'resume'; sessionId: string }
  | { kind: 'main'; day: ProgramDayRow; minutes: number; exerciseCount: number }
  | { kind: 'rest'; next: ProgramDayRow | null };

export interface HubInput {
  profile: ProfileRow | null;
  activeSession: SessionRow | null;
  nextDay: ProgramDayRow | null;
  today: number;
  preferredDays: number[];
  sessionMinutes?: number;
  exerciseCount?: number;
}

export function hubState(input: HubInput): HubState {
  if (!input.profile) return { kind: 'onboarding' };
  if (input.activeSession) return { kind: 'resume', sessionId: input.activeSession.id };
  if (!input.nextDay) return { kind: 'rest', next: null };
  // No preferred days means "any day works" — never strand a new Hunter on rest.
  if (input.preferredDays.length === 0 || input.preferredDays.includes(input.today)) {
    return {
      kind: 'main',
      day: input.nextDay,
      minutes: input.sessionMinutes ?? 40,
      exerciseCount: input.exerciseCount ?? 4,
    };
  }
  return { kind: 'rest', next: input.nextDay };
}
