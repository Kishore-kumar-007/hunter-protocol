export interface ValidatableSet {
  reps: number;
  loadKg: number;
  setIndex: number;
  rpe: number | null;
}

export function assertValidSet(input: ValidatableSet): void {
  if (!Number.isInteger(input.reps) || input.reps < 1 || input.reps > 1000) {
    throw new Error('INVALID_REPS');
  }
  if (!Number.isFinite(input.loadKg) || input.loadKg < 0 || input.loadKg > 1000) {
    throw new Error('INVALID_LOAD');
  }
  if (!Number.isInteger(input.setIndex) || input.setIndex < 0 || input.setIndex > 99) {
    throw new Error('INVALID_SET_INDEX');
  }
  if (input.rpe !== null && (!Number.isFinite(input.rpe) || input.rpe < 1 || input.rpe > 10)) {
    throw new Error('INVALID_RPE');
  }
}
