import type { StatTotals } from '@/lib/stats';

export type ContractType = 'movement' | 'mobility' | 'core' | 'recovery' | 'challenge';

interface ContractTemplate {
  id: string;
  type: ContractType;
  title: string;
  target: string;
  targetSeconds: number;
}

const templates: ContractTemplate[] = [
  {
    id: 'walk',
    type: 'movement',
    title: 'Take a walk',
    target: '10 minutes at an easy pace',
    targetSeconds: 600,
  },
  {
    id: 'jog',
    type: 'movement',
    title: 'Easy jog',
    target: '5 minutes at a conversational pace',
    targetSeconds: 300,
  },
  {
    id: 'stairs',
    type: 'movement',
    title: 'Climb stairs',
    target: '3 minutes at a comfortable pace',
    targetSeconds: 180,
  },
  {
    id: 'flow',
    type: 'mobility',
    title: 'Mobility flow',
    target: '5 minutes of comfortable joint movement',
    targetSeconds: 300,
  },
  {
    id: 'stretch',
    type: 'mobility',
    title: 'Stretch break',
    target: 'Hold a comfortable stretch for 30 seconds per side',
    targetSeconds: 60,
  },
  {
    id: 'plank',
    type: 'core',
    title: 'Hold a plank',
    target: '20 seconds with steady breathing',
    targetSeconds: 0,
  },
  {
    id: 'dead-bug',
    type: 'core',
    title: 'Practice dead bugs',
    target: '5 controlled reps per side',
    targetSeconds: 0,
  },
  {
    id: 'water',
    type: 'recovery',
    title: 'Hydration break',
    target: 'Drink a glass of water',
    targetSeconds: 0,
  },
  {
    id: 'sleep',
    type: 'recovery',
    title: 'Sleep check-in',
    target: 'Note how rested you feel today',
    targetSeconds: 0,
  },
  {
    id: 'extra-set',
    type: 'challenge',
    title: 'Log a practice set',
    target: 'Add one light set of a familiar exercise if recovered',
    targetSeconds: 0,
  },
  {
    id: 'no-skip',
    type: 'challenge',
    title: 'Finish the plan',
    target: 'Complete your planned session if training today',
    targetSeconds: 0,
  },
];

const statForType: Record<ContractType, keyof StatTotals> = {
  movement: 'endurance',
  mobility: 'mobility',
  core: 'strength',
  recovery: 'discipline',
  challenge: 'discipline',
};

export function contractDate(date: Date): string {
  const localDay = new Date(date);
  if (localDay.getHours() < 4) localDay.setDate(localDay.getDate() - 1);
  const month = String(localDay.getMonth() + 1).padStart(2, '0');
  const day = String(localDay.getDate()).padStart(2, '0');
  return `${localDay.getFullYear()}-${month}-${day}`;
}

export function drawContracts(seed: string, stats: StatTotals): ContractTemplate[] {
  let random = 2166136261;
  for (const char of seed) random = Math.imul(random ^ char.charCodeAt(0), 16777619);
  const lowest = Math.min(...Object.values(stats));
  let pool = templates.map((template) => ({
    template,
    weight: stats[statForType[template.type]] === lowest ? 4 : 1,
  }));

  return [0, 1, 2].map(() => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
    let ticket = (random / 4294967296) * total;
    const selected = pool.find(({ weight }) => {
      ticket -= weight;
      return ticket < 0;
    });
    if (!selected) throw new Error('Daily contract pool is empty');
    pool = pool.filter(({ template }) => template.type !== selected.template.type);
    return selected.template;
  });
}
