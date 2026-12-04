import { and, asc, desc, eq } from 'drizzle-orm';
import { recordMerit, refreshStatCache, totalMerit } from '@/db/merit';
import { markProgramDayComplete } from '@/db/programs';
import {
  type ExerciseRow,
  exercises,
  meritEvents,
  type ProgramDayRow,
  type ProgramExerciseRow,
  programDays,
  programExercises,
  type SessionRow,
  type SetRow,
  sessions,
  sets,
  statCache,
} from '@/db/schema';
import type { Db } from '@/db/types';
import { newId } from '@/lib/ids';
import { levelForMerit, MERIT_PER_SESSION, setMerit } from '@/lib/merit';
import type { StatTotals } from '@/lib/stats';
import { tierForLevel } from '@/lib/tiers';
import { assertValidSet } from '@/lib/validation';

export interface LogSetInput {
  sessionId: string;
  exerciseId: string;
  setIndex: number;
  reps: number;
  loadKg: number;
  unit: 'kg' | 'lb';
  rpe: number | null;
  isWarmup: boolean;
  now?: number;
}

export interface LogSetResult {
  setId: string;
  merit: number;
  duplicate: boolean;
}

export interface CompleteSessionInput {
  energy: number;
  sessionRpe: number | null;
  now?: number;
}

export interface CompleteSessionResult {
  sessionId: string;
  merit: number;
  totalMerit: number;
  levelBefore: number;
  levelAfter: number;
  levelUp: boolean;
  alreadyCompleted: boolean;
  stats: StatTotals;
}

export interface SessionDetailExercise {
  exercise: ExerciseRow;
  prescription: ProgramExerciseRow;
  sets: SetRow[];
}

export interface SessionDetail {
  session: SessionRow;
  programDay: ProgramDayRow | null;
  exercises: SessionDetailExercise[];
}

export function startSession(db: Db, programDayId: string, now: number = Date.now()): string {
  const id = newId();
  db.insert(sessions)
    .values({
      id,
      programDayId,
      startedAt: now,
      completedAt: null,
      status: 'active',
      notes: null,
      sessionRpe: null,
      energy: null,
    })
    .run();
  return id;
}

export function getActiveSession(db: Db): SessionRow | null {
  return (
    db
      .select()
      .from(sessions)
      .where(eq(sessions.status, 'active'))
      .orderBy(desc(sessions.startedAt))
      .limit(1)
      .get() ?? null
  );
}

export function logSet(db: Db, input: LogSetInput): LogSetResult {
  assertValidSet(input);

  const existing = db
    .select({ id: sets.id })
    .from(sets)
    .where(
      and(
        eq(sets.sessionId, input.sessionId),
        eq(sets.exerciseId, input.exerciseId),
        eq(sets.setIndex, input.setIndex),
      ),
    )
    .get();
  if (existing) return { setId: existing.id, merit: 0, duplicate: true };

  const now = input.now ?? Date.now();
  const setId = newId();
  db.insert(sets)
    .values({
      id: setId,
      sessionId: input.sessionId,
      exerciseId: input.exerciseId,
      setIndex: input.setIndex,
      reps: input.reps,
      loadKg: input.loadKg,
      unit: input.unit,
      rpe: input.rpe,
      isWarmup: input.isWarmup,
      completedAt: now,
    })
    .run();

  const merit = setMerit(input.reps, input.isWarmup);
  if (merit > 0) recordMerit(db, 'set', merit, setId, null, now);

  return { setId, merit, duplicate: false };
}

export function completeSession(
  db: Db,
  sessionId: string,
  input: CompleteSessionInput,
): CompleteSessionResult {
  const session = db.select().from(sessions).where(eq(sessions.id, sessionId)).get();
  if (!session) throw new Error('SESSION_NOT_FOUND');

  const now = input.now ?? Date.now();

  if (session.status === 'completed') {
    const total = totalMerit(db);
    const level = levelForMerit(total);
    return {
      sessionId,
      merit: 0,
      totalMerit: total,
      levelBefore: level,
      levelAfter: level,
      levelUp: false,
      alreadyCompleted: true,
      stats: refreshStatCache(db, now),
    };
  }

  const before = totalMerit(db);
  const levelBefore = levelForMerit(before);
  recordMerit(db, 'session', MERIT_PER_SESSION, sessionId, null, now);

  db.update(sessions)
    .set({
      status: 'completed',
      completedAt: now,
      energy: input.energy,
      sessionRpe: input.sessionRpe,
    })
    .where(eq(sessions.id, sessionId))
    .run();

  if (session.programDayId) {
    markProgramDayComplete(db, session.programDayId, now);
  }

  const stats = refreshStatCache(db, now);
  const total = totalMerit(db);
  const levelAfter = levelForMerit(total);

  return {
    sessionId,
    merit: MERIT_PER_SESSION,
    totalMerit: total,
    levelBefore,
    levelAfter,
    levelUp: levelAfter > levelBefore,
    alreadyCompleted: false,
    stats,
  };
}

export function getSessionDetail(db: Db, sessionId: string): SessionDetail | null {
  const session = db.select().from(sessions).where(eq(sessions.id, sessionId)).get();
  if (!session) return null;

  const programDay = session.programDayId
    ? (db.select().from(programDays).where(eq(programDays.id, session.programDayId)).get() ?? null)
    : null;

  const logged = db
    .select()
    .from(sets)
    .where(eq(sets.sessionId, sessionId))
    .orderBy(asc(sets.setIndex))
    .all();

  const detailExercises: SessionDetailExercise[] = [];
  if (programDay) {
    const prescriptions = db
      .select()
      .from(programExercises)
      .where(eq(programExercises.programDayId, programDay.id))
      .orderBy(asc(programExercises.orderIndex))
      .all();

    for (const prescription of prescriptions) {
      const exercise = db
        .select()
        .from(exercises)
        .where(eq(exercises.id, prescription.exerciseId))
        .get();
      if (!exercise) continue;
      detailExercises.push({
        exercise,
        prescription,
        sets: logged.filter((set) => set.exerciseId === prescription.exerciseId),
      });
    }
  }

  return { session, programDay, exercises: detailExercises };
}

export interface SessionSummary {
  session: SessionRow;
  programDay: ProgramDayRow | null;
  sets: SetRow[];
  meritEarned: number;
  totalMerit: number;
  level: number;
  tier: { tier: number; name: string };
  levelUp: boolean;
  stats: StatTotals;
}

export function getSessionSummary(db: Db, sessionId: string): SessionSummary | null {
  const session = db.select().from(sessions).where(eq(sessions.id, sessionId)).get();
  if (!session) return null;

  const sessionSets = db
    .select()
    .from(sets)
    .where(eq(sets.sessionId, sessionId))
    .orderBy(asc(sets.setIndex))
    .all();

  const programDay = session.programDayId
    ? (db.select().from(programDays).where(eq(programDays.id, session.programDayId)).get() ?? null)
    : null;

  const refIds = new Set<string>([sessionId, ...sessionSets.map((set) => set.id)]);
  const earned = db
    .select()
    .from(meritEvents)
    .all()
    .filter((event) => event.refId !== null && refIds.has(event.refId))
    .reduce((sum, event) => sum + event.amount, 0);

  const total = totalMerit(db);
  const level = levelForMerit(total);
  const levelBefore = levelForMerit(Math.max(0, total - earned));
  const cached = db.select().from(statCache).where(eq(statCache.id, 1)).get();

  return {
    session,
    programDay,
    sets: sessionSets,
    meritEarned: earned,
    totalMerit: total,
    level,
    tier: tierForLevel(level),
    levelUp: level > levelBefore,
    stats: cached
      ? {
          strength: cached.strength,
          endurance: cached.endurance,
          mobility: cached.mobility,
          discipline: cached.discipline,
        }
      : { strength: 0, endurance: 0, mobility: 0, discipline: 0 },
  };
}

export function listSessions(db: Db, limit: number = 50): SessionRow[] {
  return db
    .select()
    .from(sessions)
    .where(eq(sessions.status, 'completed'))
    .orderBy(desc(sessions.completedAt))
    .limit(limit)
    .all();
}
