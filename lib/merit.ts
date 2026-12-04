export const MERIT_PER_LEVEL = 300;
export const MERIT_PER_SESSION = 25;

export function setMerit(reps: number, isWarmup: boolean): number {
  return isWarmup ? 0 : 5 + reps;
}

export function levelForMerit(total: number): number {
  return Math.floor(total / MERIT_PER_LEVEL) + 1;
}

export function meritForNextLevel(level: number): number {
  return level * MERIT_PER_LEVEL;
}

export function meritIntoLevel(total: number): { level: number; into: number; needed: number } {
  return {
    level: levelForMerit(total),
    into: total % MERIT_PER_LEVEL,
    needed: MERIT_PER_LEVEL,
  };
}
