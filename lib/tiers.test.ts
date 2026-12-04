import { tierForLevel } from '@/lib/tiers';

describe('tiers', () => {
  it('maps levels to tiers at the spec boundaries', () => {
    expect(tierForLevel(1)).toEqual({ tier: 1, name: 'Initiate' });
    expect(tierForLevel(5)).toEqual({ tier: 2, name: 'Aspirant' });
    expect(tierForLevel(12)).toEqual({ tier: 3, name: 'Adept' });
    expect(tierForLevel(22)).toEqual({ tier: 4, name: 'Veteran' });
    expect(tierForLevel(35)).toEqual({ tier: 5, name: 'Elite' });
    expect(tierForLevel(50)).toEqual({ tier: 6, name: 'Master' });
    expect(tierForLevel(70)).toEqual({ tier: 7, name: 'Apex' });
  });
});
