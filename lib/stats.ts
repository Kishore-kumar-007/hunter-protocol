export interface StatSet {
  reps: number;
  loadKg: number;
  isWarmup: boolean;
}

export interface StatTotals {
  strength: number;
  endurance: number;
  mobility: number;
  discipline: number;
}

export function deriveStats(
  sets: StatSet[],
  completedSessions: number,
  contractMinutes: number = 0,
): StatTotals {
  const working = sets.filter((set) => !set.isWarmup);
  const tonnage = working.reduce((sum, set) => sum + set.loadKg * set.reps, 0);
  const reps = working.reduce((sum, set) => sum + set.reps, 0);

  return {
    strength: Math.round(tonnage / 100),
    endurance: Math.round(reps / 10) + Math.round(contractMinutes / 2),
    mobility: contractMinutes,
    discipline: completedSessions * 5,
  };
}
