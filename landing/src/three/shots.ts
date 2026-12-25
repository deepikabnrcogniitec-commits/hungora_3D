import type { Shot } from './components/CameraRig'

/** Camera stops shared between pages. Plain data, so pages can use it before Three.js has loaded. */

/** Every page ends at the same table, with the app on it. */
export const downloadShot: Shot = { at: '#download', pos: [-3.38, 0.93, 7.5], look: [-3.62, 0.842, 6.95], fov: 22, shift: 0.22, phone: { pos: [-3.42, 0.93, 7.45], fov: 48, lift: 0.225 } }
