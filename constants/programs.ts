import type { ProgramTemplate, TemplateExercise } from '@/lib/types';

const compound = (exerciseId: string): TemplateExercise => ({
  exerciseId,
  sets: 4,
  repMin: 5,
  repMax: 8,
  targetRpe: 8,
  restSeconds: 90,
});

const accessory = (exerciseId: string): TemplateExercise => ({
  exerciseId,
  sets: 3,
  repMin: 8,
  repMax: 12,
  targetRpe: 8,
  restSeconds: 60,
});

const bodyweight = (exerciseId: string): TemplateExercise => ({
  exerciseId,
  sets: 3,
  repMin: 10,
  repMax: 15,
  targetRpe: null,
  restSeconds: 60,
});

const core = (exerciseId: string): TemplateExercise => ({
  exerciseId,
  sets: 3,
  repMin: 10,
  repMax: 15,
  targetRpe: null,
  restSeconds: 45,
});

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: 'full-body-foundation',
    name: 'Full Body Foundation',
    daysPerWeek: 3,
    weeks: 8,
    days: [
      {
        focus: 'Full Body A',
        exercises: [
          compound('goblet-squat'),
          bodyweight('push-up'),
          accessory('dumbbell-row'),
          core('plank'),
        ],
      },
      {
        focus: 'Full Body B',
        exercises: [
          bodyweight('glute-bridge'),
          compound('overhead-press'),
          bodyweight('inverted-row'),
          core('dead-bug'),
        ],
      },
      {
        focus: 'Full Body C',
        exercises: [
          bodyweight('split-squat'),
          bodyweight('incline-push-up'),
          accessory('band-pull-apart'),
          core('side-plank'),
        ],
      },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    daysPerWeek: 4,
    weeks: 8,
    days: [
      {
        focus: 'Upper A',
        exercises: [
          compound('bench-press'),
          compound('barbell-row'),
          compound('overhead-press'),
          compound('pull-up'),
          accessory('face-pull'),
        ],
      },
      {
        focus: 'Lower A',
        exercises: [
          compound('barbell-squat'),
          compound('romanian-deadlift'),
          bodyweight('split-squat'),
          accessory('calf-raise'),
          core('plank'),
        ],
      },
      {
        focus: 'Upper B',
        exercises: [
          compound('incline-dumbbell-press'),
          accessory('dumbbell-row'),
          accessory('lateral-raise'),
          compound('chin-up'),
          bodyweight('dip'),
        ],
      },
      {
        focus: 'Lower B',
        exercises: [
          compound('deadlift'),
          compound('goblet-squat'),
          bodyweight('lunge'),
          core('leg-raise'),
          core('side-plank'),
        ],
      },
    ],
  },
  {
    id: 'push-pull-legs',
    name: 'Push / Pull / Legs',
    daysPerWeek: 3,
    weeks: 8,
    days: [
      {
        focus: 'Push',
        exercises: [
          compound('bench-press'),
          compound('overhead-press'),
          accessory('incline-dumbbell-press'),
          accessory('lateral-raise'),
          bodyweight('dip'),
        ],
      },
      {
        focus: 'Pull',
        exercises: [
          compound('barbell-row'),
          compound('pull-up'),
          accessory('face-pull'),
          accessory('dumbbell-row'),
          accessory('dumbbell-curl'),
        ],
      },
      {
        focus: 'Legs',
        exercises: [
          compound('barbell-squat'),
          compound('romanian-deadlift'),
          bodyweight('lunge'),
          accessory('calf-raise'),
          core('plank'),
        ],
      },
    ],
  },
  {
    id: 'home-full-body',
    name: 'Home Full Body',
    daysPerWeek: 3,
    weeks: 8,
    days: [
      {
        focus: 'Home A',
        exercises: [
          bodyweight('push-up'),
          bodyweight('bodyweight-squat'),
          bodyweight('inverted-row'),
          core('plank'),
        ],
      },
      {
        focus: 'Home B',
        exercises: [
          bodyweight('incline-push-up'),
          bodyweight('split-squat'),
          accessory('band-pull-apart'),
          core('dead-bug'),
        ],
      },
      {
        focus: 'Home C',
        exercises: [
          bodyweight('knee-push-up'),
          bodyweight('glute-bridge'),
          core('superman'),
          core('side-plank'),
        ],
      },
    ],
  },
  {
    id: 'minimalist-strength',
    name: 'Minimalist Strength',
    daysPerWeek: 2,
    weeks: 8,
    days: [
      {
        focus: 'Strength A',
        exercises: [
          compound('goblet-squat'),
          bodyweight('push-up'),
          accessory('dumbbell-row'),
          core('plank'),
        ],
      },
      {
        focus: 'Strength B',
        exercises: [
          compound('romanian-deadlift'),
          compound('overhead-press'),
          compound('pull-up'),
          core('dead-bug'),
        ],
      },
    ],
  },
];
