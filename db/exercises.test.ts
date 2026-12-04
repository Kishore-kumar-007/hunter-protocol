import { getExercise, listExercises, seedExercises } from '@/db/exercises';
import { createTestDb } from '@/db/testDb';

describe('exercise seed', () => {
  it('seeds at least 30 exercises and is idempotent', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const first = listExercises(db);
    expect(first.length).toBeGreaterThanOrEqual(30);
    seedExercises(db);
    expect(listExercises(db).length).toBe(first.length);
  });
  it('exposes the push-up', async () => {
    const db = await createTestDb();
    seedExercises(db);
    expect(getExercise(db, 'push-up')?.pattern).toBe('push');
  });
});
