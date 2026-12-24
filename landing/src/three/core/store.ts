import { useSyncExternalStore } from 'react'

/** Small shared state between page UI (DOM) and the 3D scene behind it. */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set(patch: Partial<T>) {
      state = { ...state, ...patch }
      listeners.forEach((l) => l())
    },
    use<S>(select: (s: T) => S): S {
      return useSyncExternalStore(
        (l) => {
          listeners.add(l)
          return () => listeners.delete(l)
        },
        () => select(state),
      )
    },
  }
}
