import { asc, desc, eq } from 'drizzle-orm';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { listExercises } from '@/db/exercises';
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
import type { Equipment, Exercise, ProgramTemplate, TemplateDay } from '@/lib/types';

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
  insertProgramWeek(db, programId, 0, days);
  return programId;
}

function insertProgramWeek(db: Db, programId: string, week: number, days: TemplateDay[]): void {
  for (const [dayIndex, day] of days.entries()) {
    const programDayId = newId();
    db.insert(programDays)
      .values({
        id: programDayId,
        programId,
        week,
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
  const days = listProgramDays(db, programId);
  const next = nextProgramDay(days);
  if (next || days.length === 0) return next;

  return db.transaction(
    (tx) => {
      const currentDays = listProgramDays(tx, programId);
      const pending = nextProgramDay(currentDays);
      if (pending) return pending;

      const latest = currentDays.at(-1);
      const program = tx.select().from(programs).where(eq(programs.id, programId)).get();
      if (!latest || !program?.active) return null;

      const template = PROGRAM_TEMPLATES.find((candidate) => candidate.id === program.templateId);
      if (!template) return null;

      const nextWeek = latest.week + 1;
      const exerciseById = new Map(listExercises(tx).map((exercise) => [exercise.id, exercise]));
      const nextDays = materializeWeek(
        template,
        nextWeek % template.weeks,
        program.equipment,
        program.limitations,
        exerciseById,
      );

      insertProgramWeek(tx, programId, nextWeek, nextDays);
      return nextProgramDay(listProgramDays(tx, programId));
    },
    { behavior: 'immediate' },
  );
}

export function markProgramDayComplete(
  db: Db,
  programDayId: string,
  now: number = Date.now(),
): void {
  db.update(programDays).set({ completedAt: now }).where(eq(programDays.id, programDayId)).run();
}
