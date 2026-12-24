import { createStore } from './core/store'

/** Screens of the Hungora app, as pictures in public/3d/app (made from scripts/app-screens.html). */
export const APP_SCREENS = ['home', 'reserve', 'confirmed', 'bill'] as const
export type AppScreen = (typeof APP_SCREENS)[number]
export const appScreenSrc = (s: AppScreen) => `/3d/app/${s}.webp`

/** Which screen the phone in the "Get the app" section is showing. */
export const appStore = createStore<{ screen: AppScreen }>({ screen: 'home' })
