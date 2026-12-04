import { deriveStats } from '@/lib/stats';

describe('stats', () => {
  it('derives strength, endurance and discipline from working sets', () => {
    const sets = [
      { reps: 10, loadKg: 50, isWarmup: false },
      { reps: 5, loadKg: 100, isWarmup: false },
      { reps: 10, loadKg: 100, isWarmup: true },
    ];
    expect(deriveStats(sets, 2)).toEqual({
      strength: 10,
      endurance: 2,
      mobility: 0,
      discipline: 10,
    });
  });
  it('adds mobility minutes without changing strength', () => {
    expect(deriveStats([], 0, 20)).toEqual({
      strength: 0,
      endurance: 10,
      mobility: 20,
      discipline: 0,
    });
  });
});
