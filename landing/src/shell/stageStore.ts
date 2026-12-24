import { createStore } from '../three/core/store'

/** How much of the current scene has arrived, 0 to 1. */
export const stageStore = createStore({ progress: 0 })
