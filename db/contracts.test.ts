import { getDailyContracts, updateContract } from '@/db/contracts';
import { refreshStatCache, totalMerit } from '@/db/merit';
import { saveProfile } from '@/db/profile';
import { statCache } from '@/db/schema';
import { createTestDb } from '@/db/testDb';
import { contractDate, drawContracts } from '@/lib/contracts';

const stats = { strength: 10, endurance: 0, mobility: 10, discipline: 10 };
const morning = new Date(2026, 11, 4, 8).getTime();

async function setup() {
  const db = await createTestDb();
  saveProfile(db, {
    goal: 'general',
    experience: 'beginner',
    equipment: ['bodyweight'],
    daysPerWeek: 3,
    preferredDays: [],
    sessionMinutes: 40,
    limitations: [],
    units: 'kg',
  });
  return db;
}

it('uses the local calendar and preserves the previous day until 04:00', () => {
  expect(contractDate(new Date(2026, 0, 1, 3, 59))).toBe('2025-12-31');
  expect(contractDate(new Date(2026, 0, 1, 4))).toBe('2026-01-01');
});

it('deterministically draws three distinct contracts with extra weight for the lowest stat', () => {
  const draws = Array.from({ length: 100 }, (_, index) =>
    drawContracts(`2026-12-04:${index}`, stats),
  );
  expect(draws).toEqual(
    Array.from({ length: 100 }, (_, index) => drawContracts(`2026-12-04:${index}`, stats)),
  );
  expect(draws.every((draw) => new Set(draw.map((contract) => contract.id)).size === 3)).toBe(true);
  expect(
    draws.filter((draw) => draw.some((contract) => contract.type === 'movement')).length,
  ).toBeGreaterThan(
    draws.filter((draw) => draw.some((contract) => contract.type === 'mobility')).length,
  );
});

it('keeps the same draw after a refresh and creates new contracts on rollover', async () => {
  const db = await setup();
  const drawn = getDailyContracts(db, 1, stats, morning);
  expect(drawn).toHaveLength(3);
  expect(getDailyContracts(db, 1, { ...stats, mobility: 0 }, morning)).toEqual(drawn);
  const tomorrow = new Date(2026, 11, 5, 4).getTime();
  expect(getDailyContracts(db, 1, stats, tomorrow).map((row) => row.date)).toEqual(
    Array(3).fill('2026-12-05'),
  );
  updateContract(db, drawn[0].id, 'complete', tomorrow);
  expect(totalMerit(db)).toBe(0);
});

it('resumes persisted movement progress and rewards the target once', async () => {
  const db = await setup();
  const draw = getDailyContracts(db, 1, stats, morning);
  const quest = draw.find((row) => row.type === 'movement');
  if (!quest) throw new Error('Expected movement contract in the fixed draw');
  updateContract(db, quest.id, 'start', morning);
  updateContract(db, quest.id, 'start', morning + 500);
  expect(getDailyContracts(db, 1, stats, morning + 1000)).toContainEqual({
    ...quest,
    startedAt: morning,
  });
  updateContract(db, quest.id, 'stop', morning + 1000);
  expect(totalMerit(db)).toBe(0);
  updateContract(db, quest.id, 'start', morning + 2000);
  const targetAt = morning + 1000 + quest.targetSeconds * 1000;
  updateContract(db, quest.id, 'stop', targetAt);
  updateContract(db, quest.id, 'complete', targetAt);
  expect(totalMerit(db)).toBe(quest.merit);
  expect(getDailyContracts(db, 1, stats, targetAt)).toContainEqual({
    ...quest,
    elapsedMs: quest.targetSeconds * 1000,
    completedAt: targetAt,
  });
});

it('accepts a manually confirmed completion once', async () => {
  const db = await setup();
  const [quest] = getDailyContracts(db, 1, stats, morning);
  updateContract(db, quest.id, 'complete', morning);
  updateContract(db, quest.id, 'complete', morning + 1000);
  expect(totalMerit(db)).toBe(quest.merit);
  expect(getDailyContracts(db, 1, stats, morning + 1000)).toContainEqual({
    ...quest,
    completedAt: morning,
  });
});

it('keeps movement and discipline gains when recomputing the stat cache', async () => {
  const db = await setup();
  const walk = getDailyContracts(db, 1, stats, morning).find((row) => row.type === 'movement');
  if (!walk) throw new Error('Expected movement contract in the fixed draw');
  updateContract(db, walk.id, 'complete', morning);
  const expected = {
    strength: 0,
    endurance: Math.round(walk.targetSeconds / 120),
    mobility: 0,
    discipline: 1,
  };

  expect(db.select().from(statCache).get()).toMatchObject(expected);
  expect(refreshStatCache(db, morning + 1000)).toEqual(expected);
});

it('adds the prescribed mobility minutes without counting them as cardio', async () => {
  const db = await setup();
  const mobilityStats = { strength: 10, endurance: 10, mobility: 0, discipline: 10 };
  const times = [4, 5, 6].map((day) => new Date(2026, 11, day, 8).getTime());
  const datesWithMobility = times.flatMap((time) =>
    getDailyContracts(db, 1, mobilityStats, time)
      .filter((row) => row.type === 'mobility')
      .map((row) => ({ time, row })),
  );
  if (!datesWithMobility.length) throw new Error('Expected a mobility contract in the fixed draws');
  const [{ time, row }] = datesWithMobility;
  updateContract(db, row.id, 'complete', time);

  expect(refreshStatCache(db, time)).toEqual({
    strength: 0,
    endurance: 0,
    mobility: row.title === 'Mobility flow' ? 5 : 1,
    discipline: 1,
  });
});
