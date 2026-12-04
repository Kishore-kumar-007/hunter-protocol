import { create } from 'zustand';

interface SessionState {
  restEndsAt: number | null;
  startRest: (seconds: number) => void;
  clearRest: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  restEndsAt: null,
  startRest: (seconds) => set({ restEndsAt: Date.now() + seconds * 1000 }),
  clearRest: () => set({ restEndsAt: null }),
}));
