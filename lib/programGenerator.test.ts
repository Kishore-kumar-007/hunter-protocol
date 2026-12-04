import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { materializeWeek, selectTemplate, substituteExercise } from '@/lib/programGenerator';

const map = new Map(EXERCISES.map((e) => [e.id, e]));
const base = { experience: 'beginner' as const, limitations: [] };

describe('template selection', () => {
  it('picks upper/lower for gym four days', () => {
    expect(
      selectTemplate({ ...base, goal: 'strength', equipment: ['gym'], daysPerWeek: 4 }).id,
    ).toBe('upper-lower');
  });
  it('picks push/pull/legs for gym three days and muscle', () => {
    expect(selectTemplate({ ...base, goal: 'muscle', equipment: ['gym'], daysPerWeek: 3 }).id).toBe(
      'push-pull-legs',
    );
  });
  it('picks minimalist for gym two days', () => {
    expect(
      selectTemplate({ ...base, goal: 'strength', equipment: ['gym'], daysPerWeek: 2 }).id,
    ).toBe('minimalist-strength');
  });
  it('picks home full body for bodyweight three days', () => {
    expect(
      selectTemplate({ ...base, goal: 'general', equipment: ['bodyweight'], daysPerWeek: 3 }).id,
    ).toBe('home-full-body');
  });
  it('picks full body foundation for bodyweight two days', () => {
    expect(
      selectTemplate({ ...base, goal: 'general', equipment: ['bodyweight'], daysPerWeek: 2 }).id,
    ).toBe('full-body-foundation');
  });
});

describe('substitution', () => {
  it('turns a barbell squat into a bodyweight squat', () => {
    expect(substituteExercise('barbell-squat', ['bodyweight'], [], map)).toBe('bodyweight-squat');
  });
  it('turns a bench press into a push-up', () => {
    expect(substituteExercise('bench-press', ['bodyweight'], [], map)).toBe('push-up');
  });
  it('never returns a gym-only exercise for a bodyweight user', () => {
    const ids = ['barbell-squat', 'bench-press', 'deadlift', 'pull-up', 'barbell-row', 'face-pull'];
    for (const id of ids) {
      const chosen = map.get(substituteExercise(id, ['bodyweight'], [], map));
      expect(chosen?.equipment).toContain('bodyweight');
    }
  });
});

describe('materializeWeek', () => {
  it('keeps every exercise available to a bodyweight user', () => {
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'upper-lower');
    if (!template) throw new Error('missing upper-lower template');
    const week = materializeWeek(template, 0, ['bodyweight'], [], map);
    for (const day of week) {
      for (const item of day.exercises) {
        expect(map.get(item.exerciseId)?.equipment).toContain('bodyweight');
      }
    }
  });
  it('returns the same number of days as the template', () => {
    const template = PROGRAM_TEMPLATES[0];
    expect(materializeWeek(template, 0, ['gym'], [], map)).toHaveLength(template.days.length);
  });
});
