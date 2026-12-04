import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import type { ContractType } from '@/lib/contracts';
import type { Equipment, Experience, Goal, Pattern, Unit } from '@/lib/types';

export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey().default(1),
  goal: text('goal').$type<Goal>().notNull(),
  experience: text('experience').$type<Experience>().notNull(),
  equipment: text('equipment', { mode: 'json' }).$type<Equipment[]>().notNull(),
  daysPerWeek: integer('daysPerWeek').notNull(),
  preferredDays: text('preferredDays', { mode: 'json' }).$type<number[]>().notNull(),
  sessionMinutes: integer('sessionMinutes').notNull(),
  limitations: text('limitations', { mode: 'json' }).$type<string[]>().notNull(),
  units: text('units').$type<Unit>().notNull(),
  createdAt: integer('createdAt').notNull(),
});

export const exercises = sqliteTable('exercises', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  pattern: text('pattern').$type<Pattern>().notNull(),
  primaryMuscles: text('primaryMuscles', { mode: 'json' }).$type<string[]>().notNull(),
  equipment: text('equipment', { mode: 'json' }).$type<Equipment[]>().notNull(),
  cues: text('cues', { mode: 'json' }).$type<string[]>().notNull(),
  substitutions: text('substitutions', { mode: 'json' }).$type<string[]>().notNull(),
  isUnilateral: integer('isUnilateral', { mode: 'boolean' }).notNull(),
});

export const programs = sqliteTable('programs', {
  id: text('id').primaryKey(),
  templateId: text('templateId').notNull(),
  name: text('name').notNull(),
  weeks: integer('weeks').notNull(),
  daysPerWeek: integer('daysPerWeek').notNull(),
  active: integer('active', { mode: 'boolean' }).notNull(),
  equipment: text('equipment', { mode: 'json' }).$type<Equipment[]>().notNull(),
  limitations: text('limitations', { mode: 'json' }).$type<string[]>().notNull(),
  startedAt: integer('startedAt').notNull(),
});

export const programDays = sqliteTable(
  'program_days',
  {
    id: text('id').primaryKey(),
    programId: text('programId')
      .notNull()
      .references(() => programs.id),
    week: integer('week').notNull(),
    dayIndex: integer('dayIndex').notNull(),
    focus: text('focus').notNull(),
    completedAt: integer('completedAt'),
  },
  (table) => [
    index('program_days_program_week_index').on(table.programId, table.week, table.dayIndex),
  ],
);

export const programExercises = sqliteTable(
  'program_exercises',
  {
    id: text('id').primaryKey(),
    programDayId: text('programDayId')
      .notNull()
      .references(() => programDays.id),
    exerciseId: text('exerciseId')
      .notNull()
      .references(() => exercises.id),
    orderIndex: integer('orderIndex').notNull(),
    sets: integer('sets').notNull(),
    repMin: integer('repMin').notNull(),
    repMax: integer('repMax').notNull(),
    targetRpe: real('targetRpe'),
    restSeconds: integer('restSeconds').notNull(),
  },
  (table) => [index('program_exercises_day_order_index').on(table.programDayId, table.orderIndex)],
);

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  programDayId: text('programDayId').references(() => programDays.id),
  startedAt: integer('startedAt').notNull(),
  completedAt: integer('completedAt'),
  status: text('status').notNull(),
  notes: text('notes'),
  sessionRpe: real('sessionRpe'),
  energy: integer('energy'),
});

export const sets = sqliteTable(
  'sets',
  {
    id: text('id').primaryKey(),
    sessionId: text('sessionId')
      .notNull()
      .references(() => sessions.id),
    exerciseId: text('exerciseId')
      .notNull()
      .references(() => exercises.id),
    setIndex: integer('setIndex').notNull(),
    reps: integer('reps').notNull(),
    loadKg: real('loadKg').notNull(),
    unit: text('unit').$type<Unit>().notNull(),
    rpe: real('rpe'),
    isWarmup: integer('isWarmup', { mode: 'boolean' }).notNull(),
    completedAt: integer('completedAt').notNull(),
  },
  (table) => [
    uniqueIndex('sets_session_exercise_index').on(
      table.sessionId,
      table.exerciseId,
      table.setIndex,
    ),
  ],
);

export const meritEvents = sqliteTable(
  'merit_events',
  {
    id: text('id').primaryKey(),
    source: text('source').notNull(),
    amount: integer('amount').notNull(),
    createdAt: integer('createdAt').notNull(),
    refId: text('refId'),
    metadata: text('metadata', { mode: 'json' }).$type<Record<string, unknown>>(),
  },
  (table) => [
    uniqueIndex('merit_events_source_ref_index')
      .on(table.source, table.refId)
      .where(sql`${table.refId} is not null`),
  ],
);

export const statCache = sqliteTable('stat_cache', {
  id: integer('id').primaryKey().default(1),
  strength: integer('strength').notNull(),
  endurance: integer('endurance').notNull(),
  mobility: integer('mobility').notNull(),
  discipline: integer('discipline').notNull(),
  updatedAt: integer('updatedAt').notNull(),
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type ProfileRow = typeof profile.$inferSelect;
export type ExerciseRow = typeof exercises.$inferSelect;
export type ProgramRow = typeof programs.$inferSelect;
export type ProgramDayRow = typeof programDays.$inferSelect;
export type ProgramExerciseRow = typeof programExercises.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type SetRow = typeof sets.$inferSelect;
export type MeritEventRow = typeof meritEvents.$inferSelect;
export type StatCacheRow = typeof statCache.$inferSelect;

export const contractDraws = sqliteTable('contract_draws', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  profileId: integer('profileId')
    .notNull()
    .references(() => profile.id),
  contractIds: text('contractIds', { mode: 'json' }).$type<string[]>().notNull(),
});

export const contracts = sqliteTable('contracts', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  type: text('type').$type<ContractType>().notNull(),
  title: text('title').notNull(),
  target: text('target').notNull(),
  targetSeconds: integer('targetSeconds').notNull(),
  elapsedMs: integer('elapsedMs').notNull().default(0),
  startedAt: integer('startedAt'),
  completedAt: integer('completedAt'),
  merit: integer('merit').notNull(),
});

export type ContractRow = typeof contracts.$inferSelect;
