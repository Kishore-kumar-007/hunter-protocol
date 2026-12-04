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
