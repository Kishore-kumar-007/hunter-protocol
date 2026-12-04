import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import { totalMerit } from '@/db/merit';
import { saveProfile } from '@/db/profile';
import { createProgram, getNextProgramDay } from '@/db/programs';
import {
  completeSession,
  getActiveSession,
  getSessionDetail,
  getSessionSummary,
  listSessions,
  logSet,
  startSession,
} from '@/db/sessions';
import { createTestDb } from '@/db/testDb';
import type { ProfileInput } from '@/lib/types';

const map = new Map(EXERCISES.map((e) => [e.id, e]));
const profileInput: ProfileInput = {
  goal: 'general',
  experience: 'beginner',
  equipment: ['bodyweight'],
  daysPerWeek: 3,
  preferredDays: [1, 3, 5],
  sessionMinutes: 40,
  limitations: [],
  units: 'kg',
};

async function setup() {
  const db = await createTestDb();
  seedExercises(db);
  saveProfile(db, profileInput);
  const template = PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body');
  if (!template) throw new Error('missing home-full-body template');
  const programId = createProgram(db, {
    template,
    equipment: ['bodyweight'],
    limitations: [],
    exerciseById: map,
  });
  const day = getNextProgramDay(db, programId);
  if (!day) throw new Error('expected a program day');
  return { db, day };
}

describe('sessions', () => {
  it('starts and finds an active session', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    expect(getActiveSession(db)?.id).toBe(id);
  });
  it('logs a set and records 5 + reps merit', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    const result = logSet(db, {
      sessionId: id,
      exerciseId: 'push-up',
      setIndex: 0,
      reps: 10,
      loadKg: 0,
      unit: 'kg',
      rpe: null,
      isWarmup: false,
    });
    expect(result).toMatchObject({ merit: 15, duplicate: false });
    expect(totalMerit(db)).toBe(15);
  });
  it('does not double-count a duplicate set', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    const input = {
      sessionId: id,
      exerciseId: 'push-up',
      setIndex: 0,
      reps: 10,
      loadKg: 0,
      unit: 'kg' as const,
      rpe: null,
      isWarmup: false,
    };
    logSet(db, input);
    const again = logSet(db, input);
    expect(again.duplicate).toBe(true);
    expect(again.merit).toBe(0);
    expect(totalMerit(db)).toBe(15);
  });
  it('rejects an invalid set', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    expect(() =>
      logSet(db, {
        sessionId: id,
        exerciseId: 'push-up',
        setIndex: 0,
        reps: 0,
        loadKg: 0,
        unit: 'kg',
        rpe: null,
        isWarmup: false,
      }),
    ).toThrow('INVALID_REPS');
  });
  it('completes once and marks the program day complete', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, {
      sessionId: id,
      exerciseId: 'push-up',
      setIndex: 0,
      reps: 10,
      loadKg: 0,
      unit: 'kg',
      rpe: null,
      isWarmup: false,
    });
    const result = completeSession(db, id, { energy: 4, sessionRpe: 7 });
    expect(result).toMatchObject({
      merit: 25,
      levelBefore: 1,
      levelAfter: 1,
      levelUp: false,
      alreadyCompleted: false,
    });
    expect(totalMerit(db)).toBe(40);
    const again = completeSession(db, id, { energy: 4, sessionRpe: 7 });
    expect(again.alreadyCompleted).toBe(true);
    expect(totalMerit(db)).toBe(40);
  });
  it('returns the logged sets in session detail', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, {
      sessionId: id,
      exerciseId: 'push-up',
      setIndex: 0,
      reps: 10,
      loadKg: 0,
      unit: 'kg',
      rpe: null,
      isWarmup: false,
    });
    const detail = getSessionDetail(db, id);
    if (!detail) throw new Error('expected session detail');
    expect(detail.exercises[0].sets).toHaveLength(1);
  });
});

describe('session summary', () => {
  it('returns merit earned in the session and the current level', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, {
      sessionId: id,
      exerciseId: 'push-up',
      setIndex: 0,
      reps: 10,
      loadKg: 0,
      unit: 'kg',
      rpe: null,
      isWarmup: false,
    });
    completeSession(db, id, { energy: 4, sessionRpe: 7 });
    const summary = getSessionSummary(db, id);
    if (!summary) throw new Error('expected session summary');
    expect(summary.meritEarned).toBe(40);
    expect(summary.totalMerit).toBe(40);
    expect(summary.level).toBe(1);
    expect(summary.tier.tier).toBe(1);
  });
  it('lists completed sessions newest first', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    completeSession(db, id, { energy: 3, sessionRpe: null });
    const sessions = listSessions(db);
    expect(sessions[0].id).toBe(id);
  });
});
