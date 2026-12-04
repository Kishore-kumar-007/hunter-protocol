import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Choice } from '@/components/ui/Choice';
import type { Experience } from '@/lib/types';
import { useOnboardingStore } from '@/stores/onboardingStore';

const LEVELS: { value: Experience; label: string; description: string }[] = [
  { value: 'beginner', label: 'Beginner', description: 'New to structured training.' },
  { value: 'intermediate', label: 'Intermediate', description: 'Six months or more.' },
  { value: 'advanced', label: 'Advanced', description: 'Years of consistent lifting.' },
];

export default function ExperienceScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const set = useOnboardingStore((state) => state.set);

  return (
    <StepScreen
      step="CALIBRATION 02 / 05"
      title="TRAINING AGE"
      subtitle="The System starts you where you are, not where you wish you were."
      onBack={() => router.back()}
      onContinue={() => router.push('/onboarding/equipment')}
      canContinue={draft.experience !== undefined}
    >
      {LEVELS.map((level) => (
        <Choice
          key={level.value}
          label={level.label}
          description={level.description}
          selected={draft.experience === level.value}
          onPress={() => set('experience', level.value)}
          testID={`experience-${level.value}`}
        />
      ))}
    </StepScreen>
  );
}
