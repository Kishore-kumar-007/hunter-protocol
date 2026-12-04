import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Choice } from '@/components/ui/Choice';
import { useOnboardingStore } from '@/stores/onboardingStore';

const LIMITATIONS = [
  { value: 'knees', label: 'Knees', description: 'Avoid deep knee loading.' },
  { value: 'shoulders', label: 'Shoulders', description: 'Avoid overhead and pressing pain.' },
  { value: 'back', label: 'Back', description: 'Avoid heavy hinging and loading.' },
];

export default function LimitationsScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const set = useOnboardingStore((state) => state.set);
  const selected = draft.limitations;

  function toggle(value: string) {
    const current = selected ?? [];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    set('limitations', next);
  }

  return (
    <StepScreen
      step="CALIBRATION 05 / 05"
      title="MOVEMENT LIMITS"
      subtitle="The System swaps exercises, it does not diagnose. Choose what to avoid."
      onBack={() => router.back()}
      onContinue={() => router.push('/onboarding/first-session')}
      canContinue={selected !== undefined}
    >
      {LIMITATIONS.map((limitation) => (
        <Choice
          key={limitation.value}
          label={limitation.label}
          description={limitation.description}
          selected={selected?.includes(limitation.value) ?? false}
          onPress={() => toggle(limitation.value)}
          testID={`limitations-${limitation.value}`}
        />
      ))}
      <Choice
        label="None"
        description="No limitations to work around."
        selected={selected?.length === 0}
        onPress={() => set('limitations', [])}
        testID="limitations-none"
      />
    </StepScreen>
  );
}
