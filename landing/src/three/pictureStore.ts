import { createStore } from './core/store'

/** A set of photos and which one is in front, shared by a page and the frame hanging in its scene. */
export const pictureStore = () => createStore<{ photos: (string | undefined)[]; active: number }>({ photos: [], active: 0 })
export type PictureStore = ReturnType<typeof pictureStore>

/** Results of a restaurant search: photos for the wall, names for the pins over the city. */
export const resultStore = pictureStore()
export const pinStore = createStore<{ names: string[] }>({ names: [] })
/** A restaurant's own photos, and photos of its dishes. */
export const placeStore = pictureStore()
export const dishStore = pictureStore()
