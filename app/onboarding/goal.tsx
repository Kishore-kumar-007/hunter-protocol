import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Choice } from '@/components/ui/Choice';
import type { Goal } from '@/lib/types';
import { useOnboardingStore } from '@/stores/onboardingStore';

const GOALS: { value: Goal; label: string; description: string }[] = [
  { value: 'strength', label: 'Strength', description: 'Heavier lifts, lower reps.' },
  { value: 'muscle', label: 'Muscle', description: 'More volume for size.' },
  { value: 'general', label: 'General fitness', description: 'Balanced training and health.' },
  { value: 'endurance', label: 'Endurance', description: 'Higher reps, shorter rests.' },
];

export default function GoalScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const set = useOnboardingStore((state) => state.set);

  return (
    <StepScreen
      step="CALIBRATION 01 / 05"
      title="PRIMARY OBJECTIVE"
      subtitle="What should the System optimise for?"
      onBack={() => router.back()}
      onContinue={() => router.push('/onboarding/experience')}
      canContinue={draft.goal !== undefined}
    >
      {GOALS.map((goal) => (
        <Choice
          key={goal.value}
          label={goal.label}
          description={goal.description}
          selected={draft.goal === goal.value}
          onPress={() => set('goal', goal.value)}
          testID={`goal-${goal.value}`}
        />
      ))}
    </StepScreen>
  );
}
