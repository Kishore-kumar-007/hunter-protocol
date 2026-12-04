import { asc, desc, eq } from 'drizzle-orm';
import {
  type ProgramDayRow,
  type ProgramRow,
  programDays,
  programExercises,
  programs,
} from '@/db/schema';
import type { Db } from '@/db/types';
import { newId } from '@/lib/ids';
import { materializeWeek, nextProgramDay } from '@/lib/programGenerator';
import type { Equipment, Exercise, ProgramTemplate } from '@/lib/types';

export function getActiveProgram(db: Db): ProgramRow | null {
  return (
    db
      .select()
      .from(programs)
      .where(eq(programs.active, true))
      .orderBy(desc(programs.startedAt))
      .limit(1)
      .get() ?? null
  );
}

export interface CreateProgramInput {
  template: ProgramTemplate;
  equipment: Equipment[];
  limitations: string[];
  exerciseById: Map<string, Exercise>;
  now?: number;
}

export function createProgram(db: Db, input: CreateProgramInput): string {
  const now = input.now ?? Date.now();
  const programId = newId();

  db.insert(programs)
    .values({
      id: programId,
      templateId: input.template.id,
      name: input.template.name,
      weeks: input.template.weeks,
      daysPerWeek: input.template.daysPerWeek,
      active: true,
      equipment: input.equipment,
      limitations: input.limitations,
      startedAt: now,
    })
    .run();

  const days = materializeWeek(
    input.template,
    0,
    input.equipment,
    input.limitations,
    input.exerciseById,
  );

  for (const [dayIndex, day] of days.entries()) {
    const programDayId = newId();
    db.insert(programDays)
      .values({
        id: programDayId,
        programId,
        week: 0,
        dayIndex,
        focus: day.focus,
        completedAt: null,
      })
      .run();

    for (const [orderIndex, exercise] of day.exercises.entries()) {
      db.insert(programExercises)
        .values({
          id: newId(),
          programDayId,
          exerciseId: exercise.exerciseId,
          orderIndex,
          sets: exercise.sets,
          repMin: exercise.repMin,
          repMax: exercise.repMax,
          targetRpe: exercise.targetRpe,
          restSeconds: exercise.restSeconds,
        })
        .run();
    }
  }

  return programId;
}

export function listProgramDays(db: Db, programId: string): ProgramDayRow[] {
  return db
    .select()
    .from(programDays)
    .where(eq(programDays.programId, programId))
    .orderBy(asc(programDays.week), asc(programDays.dayIndex))
    .all();
}

export function getNextProgramDay(db: Db, programId: string): ProgramDayRow | null {
  return nextProgramDay(listProgramDays(db, programId));
}

export function markProgramDayComplete(
  db: Db,
  programDayId: string,
  now: number = Date.now(),
): void {
  db.update(programDays).set({ completedAt: now }).where(eq(programDays.id, programDayId)).run();
}
