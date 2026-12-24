import { createStore } from './core/store'

/** Photos of the featured restaurants, and which one the visitor is pointing at. Shown on the dining hall wall. */
export const featuredStore = createStore<{ photos: (string | undefined)[]; active: number }>({ photos: [], active: 0 })
