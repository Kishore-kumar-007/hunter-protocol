import { levelForMerit, meritForNextLevel, meritIntoLevel, setMerit } from '@/lib/merit';

describe('merit', () => {
  it('gives 5 + reps for a working set', () => {
    expect(setMerit(8, false)).toBe(13);
  });
  it('gives zero for a warm-up set', () => {
    expect(setMerit(8, true)).toBe(0);
  });
  it('levels every 300 merit', () => {
    expect(levelForMerit(0)).toBe(1);
    expect(levelForMerit(299)).toBe(1);
    expect(levelForMerit(300)).toBe(2);
    expect(levelForMerit(900)).toBe(4);
  });
  it('reports progress into the level', () => {
    expect(meritIntoLevel(310)).toEqual({ level: 2, into: 10, needed: 300 });
  });
  it('reports the next threshold', () => {
    expect(meritForNextLevel(1)).toBe(300);
    expect(meritForNextLevel(2)).toBe(600);
  });
});
