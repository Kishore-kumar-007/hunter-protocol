import { assertValidSet } from '@/lib/validation';

describe('set validation', () => {
  it('accepts a normal set', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 60, setIndex: 0, rpe: 8 })).not.toThrow();
  });
  it('rejects zero reps', () => {
    expect(() => assertValidSet({ reps: 0, loadKg: 0, setIndex: 0, rpe: null })).toThrow(
      'INVALID_REPS',
    );
  });
  it('rejects negative load', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: -1, setIndex: 0, rpe: null })).toThrow(
      'INVALID_LOAD',
    );
  });
  it('rejects a negative set index', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 0, setIndex: -1, rpe: null })).toThrow(
      'INVALID_SET_INDEX',
    );
  });
  it('rejects an out-of-range RPE', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 0, setIndex: 0, rpe: 11 })).toThrow(
      'INVALID_RPE',
    );
  });
});
