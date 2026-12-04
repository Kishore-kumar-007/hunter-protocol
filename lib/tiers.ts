const TIERS = [
  { tier: 1, name: 'Initiate', gate: 1 },
  { tier: 2, name: 'Aspirant', gate: 5 },
  { tier: 3, name: 'Adept', gate: 12 },
  { tier: 4, name: 'Veteran', gate: 22 },
  { tier: 5, name: 'Elite', gate: 35 },
  { tier: 6, name: 'Master', gate: 50 },
  { tier: 7, name: 'Apex', gate: 70 },
];

export function tierForLevel(level: number): { tier: number; name: string } {
  let current = TIERS[0];
  for (const tier of TIERS) {
    if (level >= tier.gate) current = tier;
  }
  return { tier: current.tier, name: current.name };
}
