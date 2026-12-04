import { asc, eq } from 'drizzle-orm';
import { EXERCISES } from '@/constants/exercises';
import { type ExerciseRow, exercises } from '@/db/schema';
import type { Db } from '@/db/types';
import type { Exercise } from '@/lib/types';

export function seedExercises(db: Db, seed: Exercise[] = EXERCISES): void {
  db.insert(exercises).values(seed).onConflictDoNothing().run();
}

export function listExercises(db: Db): ExerciseRow[] {
  return db.select().from(exercises).orderBy(asc(exercises.name)).all();
}

export function getExercise(db: Db, id: string): ExerciseRow | null {
  return db.select().from(exercises).where(eq(exercises.id, id)).get() ?? null;
}
