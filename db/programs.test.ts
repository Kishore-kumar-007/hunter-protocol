import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import {
  createProgram,
  getActiveProgram,
  getNextProgramDay,
  listProgramDays,
  markProgramDayComplete,
} from '@/db/programs';
import { programExercises } from '@/db/schema';
import { createTestDb } from '@/db/testDb';

const map = new Map(EXERCISES.map((e) => [e.id, e]));

describe('programs', () => {
  it('creates one active program with the template days', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body');
    if (!template) throw new Error('missing home-full-body template');
    const id = createProgram(db, {
      template,
      equipment: ['bodyweight'],
      limitations: [],
      exerciseById: map,
    });
    expect(getActiveProgram(db)?.id).toBe(id);
    expect(listProgramDays(db, id)).toHaveLength(template.days.length);
  });
  it('advances to the next incomplete day', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES[0];
    const id = createProgram(db, {
      template,
      equipment: ['gym'],
      limitations: [],
      exerciseById: map,
    });
    const first = getNextProgramDay(db, id);
    if (!first) throw new Error('expected a first program day');
    expect(first.dayIndex).toBe(0);
    markProgramDayComplete(db, first.id);
    expect(getNextProgramDay(db, id)?.dayIndex).toBe(1);
  });
  it('materializes the next week once when the current week is complete', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES[0];
    const id = createProgram(db, {
      template,
      equipment: ['bodyweight'],
      limitations: [],
      exerciseById: map,
    });
    const firstWeek = listProgramDays(db, id);
    for (const day of firstWeek) {
      markProgramDayComplete(db, day.id);
    }
    expect(listProgramDays(db, id)).toEqual(
      firstWeek.map((day) => expect.objectContaining({ id: day.id, week: 0 })),
    );

    const next = getNextProgramDay(db, id);
    expect(next).toMatchObject({ week: 1, dayIndex: 0, completedAt: null });
    expect(getNextProgramDay(db, id)).toEqual(next);
    expect(listProgramDays(db, id)).toHaveLength(2 * template.days.length);
    const exercises = db.select().from(programExercises).orderBy(programExercises.orderIndex).all();
    expect(
      exercises
        .filter((exercise) => exercise.programDayId === next?.id)
        .map((row) => row.exerciseId),
    ).toEqual(
      exercises
        .filter((exercise) => exercise.programDayId === firstWeek[0].id)
        .map((row) => row.exerciseId),
    );
  });
  it('continues numbering program weeks after the template cycle ends', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES[0];
    const id = createProgram(db, {
      template,
      equipment: ['bodyweight'],
      limitations: [],
      exerciseById: map,
    });

    for (let week = 0; week < template.weeks; week += 1) {
      for (let dayIndex = 0; dayIndex < template.days.length; dayIndex += 1) {
        const day = getNextProgramDay(db, id);
        if (!day) throw new Error(`missing week ${week} day ${dayIndex}`);
        markProgramDayComplete(db, day.id);
      }
    }

    expect(getNextProgramDay(db, id)).toMatchObject({ week: template.weeks, dayIndex: 0 });
  });
  it('never stores a gym-only exercise for a bodyweight program', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'upper-lower');
    if (!template) throw new Error('missing upper-lower template');
    const id = createProgram(db, {
      template,
      equipment: ['bodyweight'],
      limitations: [],
      exerciseById: map,
    });
    const day = listProgramDays(db, id)[0];
    const rows = db
      .select()
      .from(programExercises)
      .all()
      .filter((row) => row.programDayId === day.id);
    for (const row of rows) {
      expect(map.get(row.exerciseId)?.equipment).toContain('bodyweight');
    }
  });
});
