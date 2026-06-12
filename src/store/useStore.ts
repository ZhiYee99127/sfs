/**
 * GLOBAL STATE  (Zustand)
 *
 * Zustand is a tiny, un-opinionated state library.
 * create() returns a hook that reads/writes a shared store
 * without any Provider boilerplate.
 *
 * Original Sage uses the same pattern:
 *   dh = create(set => ({ isLoaderReady: false, setIsLoaderReady: ... }))
 */
import { create } from "zustand";

interface StoreState {
  /** true once the loader canvas has fully rendered and its 2 s delay has elapsed */
  isLoaderReady: boolean;
  setIsLoaderReady: (v: boolean) => void;

  /** true once the loader fade-out animation completes – triggers the main scene */
  isSceneReady: boolean;
  setIsSceneReady: (v: boolean) => void;

  /** 0-100 – drives the progress bar in the loader */
  loadingProgress: number;
  setLoadingProgress: (v: number) => void;

  /** background music on/off */
  isSoundOn: boolean;
  toggleSound: () => void;
}

export const useStore = create<StoreState>((set) => ({
  isLoaderReady: false,
  setIsLoaderReady: (v) => set({ isLoaderReady: v }),

  isSceneReady: false,
  setIsSceneReady: (v) => set({ isSceneReady: v }),

  loadingProgress: 0,
  setLoadingProgress: (v) => set({ loadingProgress: v }),

  isSoundOn: false,
  toggleSound: () => set((s) => ({ isSoundOn: !s.isSoundOn })),
}));
