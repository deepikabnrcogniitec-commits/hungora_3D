import { createStore } from './core/store'

/** Which cuisine the visitor is looking at, and whether the frames are down. The page's buttons and the 3D frames both use it. */
export const cuisineStore = createStore({ active: 0, shown: false })
