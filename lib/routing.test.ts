import type { ProfileRow, ProgramRow } from '@/db/schema';
import { initialRoute } from '@/lib/routing';

const profile = { id: 1 } as ProfileRow;
const program = { id: 'p1' } as ProgramRow;

describe('initial route', () => {
  it('sends a new user to onboarding', () => {
    expect(initialRoute(null, null)).toBe('/(onboarding)');
  });
  it('sends a profiled user without a program to first session', () => {
    expect(initialRoute(profile, null)).toBe('/(onboarding)/first-session');
  });
  it('sends a ready user to the tabs', () => {
    expect(initialRoute(profile, program)).toBe('/(tabs)');
  });
});
