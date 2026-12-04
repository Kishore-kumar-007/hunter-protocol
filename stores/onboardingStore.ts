import { create } from 'zustand';
import type { ProfileInput } from '@/lib/types';

interface OnboardingState {
  draft: Partial<ProfileInput>;
  set: <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  draft: {},
  set: (key, value) => set((state) => ({ draft: { ...state.draft, [key]: value } })),
  reset: () => set({ draft: {} }),
}));
