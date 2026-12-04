import { eq } from 'drizzle-orm';
import { totalMerit } from '@/db/merit';
import { getProfile } from '@/db/profile';
import { getActiveProgram, getNextProgramDay } from '@/db/programs';
import type { ProfileRow, ProgramDayRow, ProgramRow, SessionRow } from '@/db/schema';
import { programExercises, statCache } from '@/db/schema';
import { getActiveSession } from '@/db/sessions';
import type { Db } from '@/db/types';
import { type HubState, hubState } from '@/lib/hub';
import { levelForMerit } from '@/lib/merit';
import type { StatTotals } from '@/lib/stats';
import { tierForLevel } from '@/lib/tiers';

export interface HubData {
  profile: ProfileRow | null;
  program: ProgramRow | null;
  nextDay: ProgramDayRow | null;
  activeSession: SessionRow | null;
  totalMerit: number;
  level: number;
  tier: { tier: number; name: string };
  stats: StatTotals;
  state: HubState;
}

export function isoToday(date: Date = new Date()): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

export function loadHubData(db: Db, today: number = isoToday()): HubData {
  const profile = getProfile(db);
  const program = getActiveProgram(db);
  const nextDay = program ? getNextProgramDay(db, program.id) : null;
  const activeSession = getActiveSession(db);
  const total = totalMerit(db);
  const level = levelForMerit(total);
  const tier = tierForLevel(level);
  const cached = db.select().from(statCache).where(eq(statCache.id, 1)).get();
  const stats: StatTotals = cached
    ? {
        strength: cached.strength,
        endurance: cached.endurance,
        mobility: cached.mobility,
        discipline: cached.discipline,
      }
    : { strength: 0, endurance: 0, mobility: 0, discipline: 0 };

  const exerciseCount = nextDay
    ? db.select().from(programExercises).where(eq(programExercises.programDayId, nextDay.id)).all()
        .length
    : 0;

  const state = hubState({
    profile,
    activeSession,
    nextDay,
    today,
    preferredDays: profile?.preferredDays ?? [],
    sessionMinutes: profile?.sessionMinutes,
    exerciseCount,
  });

  return {
    profile,
    program,
    nextDay,
    activeSession,
    totalMerit: total,
    level,
    tier,
    stats,
    state,
  };
}
