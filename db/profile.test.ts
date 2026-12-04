import { getProfile, saveProfile } from '@/db/profile';
import { createTestDb } from '@/db/testDb';
import type { ProfileInput } from '@/lib/types';

const input: ProfileInput = {
  goal: 'strength',
  experience: 'beginner',
  equipment: ['gym'],
  daysPerWeek: 4,
  preferredDays: [1, 3, 5, 6],
  sessionMinutes: 60,
  limitations: [],
  units: 'kg',
};

describe('profile', () => {
  it('returns null before onboarding', async () => {
    const db = await createTestDb();
    expect(getProfile(db)).toBeNull();
  });
  it('round-trips a profile', async () => {
    const db = await createTestDb();
    saveProfile(db, input);
    expect(getProfile(db)).toMatchObject({ goal: 'strength', daysPerWeek: 4, units: 'kg' });
  });
  it('replaces the single profile row', async () => {
    const db = await createTestDb();
    saveProfile(db, input);
    saveProfile(db, { ...input, goal: 'general' });
    expect(getProfile(db)?.goal).toBe('general');
  });
});
