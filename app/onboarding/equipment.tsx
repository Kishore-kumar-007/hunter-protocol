import { useRouter } from 'expo-router';
import { StepScreen } from '@/components/onboarding/StepScreen';
import { Choice } from '@/components/ui/Choice';
import type { Equipment } from '@/lib/types';
import { useOnboardingStore } from '@/stores/onboardingStore';

const KITS: { value: Equipment; label: string; description: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight', description: 'No equipment needed.' },
  { value: 'dumbbells', label: 'Dumbbells', description: 'One pair or adjustable.' },
  { value: 'bands', label: 'Bands', description: 'Resistance bands.' },
  { value: 'gym', label: 'Full gym', description: 'Barbells, racks and machines.' },
];

export default function EquipmentScreen() {
  const router = useRouter();
  const draft = useOnboardingStore((state) => state.draft);
  const set = useOnboardingStore((state) => state.set);
  const selected = draft.equipment ?? [];

  function toggle(value: Equipment) {
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    set('equipment', next);
  }

  return (
    <StepScreen
      step="CALIBRATION 03 / 05"
      title="AVAILABLE EQUIPMENT"
      subtitle="Select everything you can train with. Bodyweight is always available."
      onBack={() => router.back()}
      onContinue={() => router.push('/onboarding/schedule')}
      canContinue={selected.length > 0}
    >
      {KITS.map((kit) => (
        <Choice
          key={kit.value}
          label={kit.label}
          description={kit.description}
          selected={selected.includes(kit.value)}
          onPress={() => toggle(kit.value)}
          testID={`equipment-${kit.value}`}
        />
      ))}
    </StepScreen>
  );
}
