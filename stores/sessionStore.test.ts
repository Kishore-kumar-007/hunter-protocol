import { useSessionStore } from '@/stores/sessionStore';

describe('session store', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-03T10:00:00Z'));
    useSessionStore.getState().clearRest();
  });
  it('starts and clears a rest timer', () => {
    useSessionStore.getState().startRest(90);
    expect(useSessionStore.getState().restEndsAt).toBe(Date.now() + 90_000);
    useSessionStore.getState().clearRest();
    expect(useSessionStore.getState().restEndsAt).toBeNull();
  });
});
