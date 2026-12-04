export type Goal = 'strength' | 'muscle' | 'general' | 'endurance';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type Equipment = 'bodyweight' | 'dumbbells' | 'bands' | 'gym';
export type Unit = 'kg' | 'lb';
export type Pattern = 'push' | 'pull' | 'squat' | 'hinge' | 'lunge' | 'core' | 'mobility' | 'carry';

export interface ProfileInput {
  goal: Goal;
  experience: Experience;
  equipment: Equipment[];
  daysPerWeek: number;
  preferredDays: number[];
  sessionMinutes: number;
  limitations: string[];
  units: Unit;
}

export interface Exercise {
  id: string;
  name: string;
  pattern: Pattern;
  primaryMuscles: string[];
  equipment: Equipment[];
  cues: string[];
  substitutions: string[];
  isUnilateral: boolean;
}

export interface TemplateExercise {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  targetRpe: number | null;
  restSeconds: number;
}

export interface TemplateDay {
  focus: string;
  exercises: TemplateExercise[];
}

export interface ProgramTemplate {
  id: string;
  name: string;
  daysPerWeek: number;
  weeks: number;
  days: TemplateDay[];
}
