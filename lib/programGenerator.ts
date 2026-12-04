import { PROGRAM_TEMPLATES } from '@/constants/programs';
import type { ProgramDayRow } from '@/db/schema';
import type {
  Equipment,
  Exercise,
  Pattern,
  ProfileInput,
  ProgramTemplate,
  TemplateDay,
  TemplateExercise,
} from '@/lib/types';

export const FALLBACK_BY_PATTERN: Record<Pattern, string> = {
  push: 'push-up',
  pull: 'inverted-row',
  squat: 'bodyweight-squat',
  hinge: 'glute-bridge',
  lunge: 'split-squat',
  core: 'dead-bug',
  mobility: 'mobility-flow',
  carry: 'walk',
};

function byId(id: string): ProgramTemplate {
  const template = PROGRAM_TEMPLATES.find((candidate) => candidate.id === id);
  if (!template) throw new Error(`Unknown program template: ${id}`);
  return template;
}

export function selectTemplate(
  input: Pick<ProfileInput, 'goal' | 'experience' | 'equipment' | 'daysPerWeek'>,
): ProgramTemplate {
  if (input.equipment.includes('gym')) {
    if (input.daysPerWeek >= 4) return byId('upper-lower');
    if (input.daysPerWeek === 3) {
      return input.goal === 'strength' ? byId('minimalist-strength') : byId('push-pull-legs');
    }
    return byId('minimalist-strength');
  }
  if (input.daysPerWeek >= 3) return byId('home-full-body');
  return byId('full-body-foundation');
}

function isEligible(exercise: Exercise, equipment: Equipment[], limitations: string[]): boolean {
  if (limitations.includes(exercise.id)) return false;
  return exercise.equipment.some((item) => equipment.includes(item));
}

export function substituteExercise(
  exerciseId: string,
  equipment: Equipment[],
  limitations: string[],
  exerciseById: Map<string, Exercise>,
): string {
  const source = exerciseById.get(exerciseId);
  if (!source) return exerciseId;
  if (isEligible(source, equipment, limitations)) return exerciseId;

  const queue = [...source.substitutions];
  const visited = new Set([exerciseId]);
  while (queue.length > 0) {
    const id = queue.shift();
    if (id === undefined || visited.has(id)) continue;
    visited.add(id);
    const candidate = exerciseById.get(id);
    if (!candidate) continue;
    if (isEligible(candidate, equipment, limitations)) return id;
    queue.push(...candidate.substitutions);
  }

  return FALLBACK_BY_PATTERN[source.pattern];
}

export function materializeWeek(
  template: ProgramTemplate,
  _week: number,
  equipment: Equipment[],
  limitations: string[],
  exerciseById: Map<string, Exercise>,
): TemplateDay[] {
  return template.days.map((day) => {
    const seen = new Set<string>();
    const exercises: TemplateExercise[] = [];
    for (const item of day.exercises) {
      const exerciseId = substituteExercise(item.exerciseId, equipment, limitations, exerciseById);
      if (seen.has(exerciseId)) continue;
      seen.add(exerciseId);
      exercises.push({ ...item, exerciseId });
    }
    return { focus: day.focus, exercises };
  });
}

export function nextProgramDay(days: ProgramDayRow[]): ProgramDayRow | null {
  const sorted = [...days].sort((a, b) => a.week - b.week || a.dayIndex - b.dayIndex);
  return sorted.find((day) => day.completedAt === null) ?? null;
}
