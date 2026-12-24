import type { Shot } from './components/CameraRig'

/** Camera stops shared between pages. Plain data, so pages can use it before Three.js has loaded. */

/** Every page ends at the same table, with the app on it. */
export const downloadShot: Shot = { at: '#download', pos: [-3.38, 0.93, 7.5], look: [-3.62, 0.842, 6.95], fov: 22, shift: 0.22, phone: { pos: [-3.42, 0.93, 7.45], fov: 48, lift: 0.225 } }

/** The marble bar. Seen from the room it runs right to left along −x. */
export const BAR = { top: 1.096, z: 16.62, x: (i: number, n: number) => ((n - 1) / 2 - i) * 1.5 }

/** One camera stop for each object on the bar. Sections alternate sides, starting with words on the left. */
export function barShots(name: string, count: number, startRight = false, from = 1): Shot[] {
  return Array.from({ length: count }, (_, i) => {
    const wordsLeft = (i % 2 === 0) !== startRight
    const cx = BAR.x(i, count)
    return {
      at: `[data-shot="${name}-${i + from}"]`,
      pos: [cx + (wordsLeft ? 0.28 : -0.28), 1.36, 15.62],
      look: [cx, 1.2, BAR.z],
      fov: 29,
      shift: wordsLeft ? 0.2 : -0.2,
      phone: { fov: 36, lift: 0.2 },
    }
  })
}
