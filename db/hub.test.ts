import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import { loadHubData } from '@/db/hub';
import { saveProfile } from '@/db/profile';
import { createProgram } from '@/db/programs';
import { createTestDb } from '@/db/testDb';

const map = new Map(EXERCISES.map((e) => [e.id, e]));

describe('hub data', () => {
  it('returns onboarding before a profile exists', async () => {
    const db = await createTestDb();
    expect(loadHubData(db, 1).state.kind).toBe('onboarding');
  });
  it('returns the main quest on a preferred day', async () => {
    const db = await createTestDb();
    seedExercises(db);
    saveProfile(db, {
      goal: 'general',
      experience: 'beginner',
      equipment: ['bodyweight'],
      daysPerWeek: 3,
      preferredDays: [1, 3, 5],
      sessionMinutes: 40,
      limitations: [],
      units: 'kg',
    });
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body');
    if (!template) throw new Error('missing home-full-body template');
    createProgram(db, {
      template,
      equipment: ['bodyweight'],
      limitations: [],
      exerciseById: map,
    });
    expect(loadHubData(db, 1).state.kind).toBe('main');
  });
});
