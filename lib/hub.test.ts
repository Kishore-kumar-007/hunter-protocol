import type { ProfileRow, ProgramDayRow, SessionRow } from '@/db/schema';
import { hubState } from '@/lib/hub';

const profile = { id: 1 } as ProfileRow;
const day = { id: 'd1', week: 0, dayIndex: 0, focus: 'Push', completedAt: null } as ProgramDayRow;
const session = { id: 's1', status: 'active' } as SessionRow;

describe('hub state', () => {
  it('sends new users to onboarding', () => {
    expect(
      hubState({ profile: null, activeSession: null, nextDay: null, today: 1, preferredDays: [] }),
    ).toEqual({ kind: 'onboarding' });
  });
  it('resumes an active session', () => {
    expect(
      hubState({ profile, activeSession: session, nextDay: day, today: 1, preferredDays: [1] }),
    ).toEqual({ kind: 'resume', sessionId: 's1' });
  });
  it('shows the main quest on a preferred day', () => {
    expect(
      hubState({ profile, activeSession: null, nextDay: day, today: 1, preferredDays: [1] }).kind,
    ).toBe('main');
  });
  it('shows the main quest when no preferred days are set', () => {
    expect(
      hubState({ profile, activeSession: null, nextDay: day, today: 4, preferredDays: [] }).kind,
    ).toBe('main');
  });
  it('shows rest but keeps the next session', () => {
    expect(
      hubState({ profile, activeSession: null, nextDay: day, today: 2, preferredDays: [1] }),
    ).toEqual({ kind: 'rest', next: day });
  });
  it('shows rest when the program is complete', () => {
    expect(
      hubState({ profile, activeSession: null, nextDay: null, today: 1, preferredDays: [1] }),
    ).toEqual({ kind: 'rest', next: null });
  });
});
