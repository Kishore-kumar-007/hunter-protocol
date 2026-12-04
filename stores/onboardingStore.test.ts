import { useOnboardingStore } from '@/stores/onboardingStore';

describe('onboarding store', () => {
  beforeEach(() => useOnboardingStore.getState().reset());
  it('starts empty', () => {
    expect(useOnboardingStore.getState().draft).toEqual({});
  });
  it('sets and resets fields', () => {
    useOnboardingStore.getState().set('goal', 'muscle');
    expect(useOnboardingStore.getState().draft.goal).toBe('muscle');
    useOnboardingStore.getState().reset();
    expect(useOnboardingStore.getState().draft).toEqual({});
  });
});
