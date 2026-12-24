import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Builder, box, cyl, lathe, model } from '../core/geometry'
import { cushionShape } from './furniture'

export const PHONE = { w: 0.078, h: 0.1688, d: 0.0084, r: 0.0132, bezel: 0.0026 }

export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const [x, y] = [w / 2, h / 2]
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, y - r)
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y)
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, -y + r)
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

const slab = (w: number, h: number, d: number, r: number, edge: number) => {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - edge * 2, h - edge * 2, r - edge), { depth: d - edge * 2, bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelSegments: 5, curveSegments: 14 })
  return g.translate(0, 0, -(d - edge * 2) / 2)
}

/** Phone body: a titanium band between two sheets of glass, with its keys and cameras. The screen is added on top. */
export const phone = model(() => {
  const { w, h, d, r } = PHONE
  const b = new Builder()
    .add('titanium', slab(w, h, d, r, 0.0016))
    .add('gloss', new THREE.ShapeGeometry(roundedRect(w - 0.0026, h - 0.0026, r - 0.0013), 16), { p: [0, 0, d / 2 + 0.00008] })
    .add('gloss', new THREE.ShapeGeometry(roundedRect(w - 0.0026, h - 0.0026, r - 0.0013), 16), { p: [0, 0, -d / 2 - 0.00008], r: [0, Math.PI, 0] })
  // volume and action keys on the left, power on the right
  for (const [y, len] of [[0.046, 0.0062], [0.0315, 0.011], [0.0175, 0.011]]) b.add('titanium', box(0.0012, len, 0.0026, 0.0005), { p: [-w / 2 - 0.0002, y, 0] })
  b.add('titanium', box(0.0012, 0.0175, 0.0026, 0.0005), { p: [w / 2 + 0.0002, 0.026, 0] })
  // antenna breaks in the band
  for (const s of [-1, 1]) for (const y of [h / 2 - 0.0185, -h / 2 + 0.0185]) b.add('black', box(0.0004, 0.0009, d - 0.0024), { p: [s * (w / 2 - 0.0001), y, 0] })
  // cameras
  b.add('gloss', box(0.034, 0.034, 0.0016, 0.0007), { p: [w / 2 - 0.0212, h / 2 - 0.0212, -d / 2 - 0.0007] })
  for (const [x, y] of [[0.0133, 0.0287], [0.0133, 0.0137], [0.0287, 0.0212]]) b.add('titanium', cyl(0.0066, 0.0066, 0.0022, 28), { p: [w / 2 - x, h / 2 - y, -d / 2 - 0.0016], r: [Math.PI / 2, 0, 0] })
  return b.build()
})

/** A small brass easel that holds the phone up on a table, its foot at the origin. */
export const phoneStand = model(() =>
  new Builder()
    .add('brass', box(0.05, 0.005, 0.07, 0.002), { p: [0, 0.0025, -0.012] })
    .add('brass', box(0.007, 0.0085, 0.003, 0.0012), { p: [-0.017, 0.0072, 0.0215] })
    .add('brass', box(0.007, 0.0085, 0.003, 0.0012), { p: [0.017, 0.0072, 0.0215] })
    .add('brass', box(0.03, 0.105, 0.004, 0.0015), { p: [0, 0.054, -0.0075], r: [-0.16, 0, 0] })
    .build(),
)

/** Map pin for discovery. */
export const pin = model(() =>
  new Builder()
    .add('brass', lathe([[0, 0], [0.004, 0.01], [0.03, 0.062], [0.038, 0.09], [0.034, 0.112], [0.02, 0.128], [0, 0.132]], 40))
    .add('porcelain', new THREE.SphereGeometry(0.016, 20, 16), { p: [0, 0.092, 0.026] })
    .build(),
)

/** Hourglass: the five-minute table hold. */
export const hourglass = model(() => {
  const b = new Builder()
  for (const y of [0.006, 0.194]) b.add('walnut', cyl(0.052, 0.052, 0.012, 40), { p: [0, y, 0] })
  for (let i = 0; i < 3; i++) b.add('brass', cyl(0.0035, 0.0035, 0.18, 10), { p: [Math.cos(i * 2.09) * 0.043, 0.1, Math.sin(i * 2.09) * 0.043] })
  b.add('glass', lathe([[0, 0.012], [0.03, 0.014], [0.035, 0.03], [0.03, 0.065], [0.005, 0.1], [0.03, 0.135], [0.035, 0.17], [0.03, 0.186], [0, 0.188]], 40))
  b.add('foam', lathe([[0, 0.013], [0.029, 0.0145], [0.033, 0.03], [0.02, 0.042], [0, 0.054]], 32))
  b.add('foam', lathe([[0, 0.103], [0.014, 0.117], [0.026, 0.133], [0.016, 0.131], [0, 0.126]], 32))
  b.add('foam', cyl(0.0009, 0.0009, 0.05, 6), { p: [0, 0.078, 0] })
  return b.build()
})

/** Leather bill folder with a receipt. */
export const billFolder = model(() =>
  new Builder()
    .add('black', box(0.13, 0.006, 0.22, 0.002), { p: [0, 0.003, 0] })
    .add('porcelain', box(0.1, 0.0012, 0.19), { p: [0.004, 0.0068, 0.006], r: [0, 0.04, 0] })
    .add('brass', box(0.086, 0.0014, 0.054, 0.0006), { p: [0.03, 0.0085, 0.06], r: [0, 0.35, 0] })
    .build(),
)

export const coin = model(() =>
  new Builder()
    .add('brass', lathe([[0, 0], [0.017, 0], [0.0182, 0.0012], [0.0182, 0.0032], [0.017, 0.0044], [0.0155, 0.0044], [0.0148, 0.0036], [0, 0.0036]], 40))
    .build(),
)

/** Brass counter bell. */
export const bell = model(() =>
  new Builder()
    .add('walnut', cyl(0.06, 0.064, 0.016, 44), { p: [0, 0.008, 0] })
    .add('brass', lathe([[0.052, 0.022], [0.053, 0.026], [0.046, 0.046], [0.028, 0.064], [0.006, 0.07], [0, 0.07]], 48))
    .add('brass', cyl(0.005, 0.005, 0.016, 12), { p: [0, 0.077, 0] })
    .add('brass', new THREE.SphereGeometry(0.009, 16, 12), { p: [0, 0.088, 0], s: [1, 0.6, 1] })
    .build(),
)

/** Padlock for secure payments. */
export const padlock = model(() =>
  new Builder()
    .add('brass', box(0.075, 0.062, 0.026, 0.008), { p: [0, 0.031, 0] })
    .add('steel', new THREE.TorusGeometry(0.024, 0.0055, 12, 32, Math.PI), { p: [0, 0.078, 0] })
    .add('steel', cyl(0.0055, 0.0055, 0.022, 12), { p: [-0.024, 0.068, 0] })
    .add('steel', cyl(0.0055, 0.0055, 0.022, 12), { p: [0.024, 0.068, 0] })
    .add('black', cyl(0.006, 0.006, 0.002, 16), { p: [0, 0.034, 0.0135], r: [Math.PI / 2, 0, 0] })
    .add('black', box(0.004, 0.015, 0.002), { p: [0, 0.025, 0.0135] })
    .build(),
)

/** Folded leather wallet. */
export const wallet = model(() =>
  new Builder()
    .add('napkin', box(0.115, 0.011, 0.088, 0.005), { p: [0, 0.0055, 0] })
    .add('napkin', box(0.115, 0.009, 0.086, 0.0042), { p: [0, 0.0152, 0.001], r: [0.03, 0, 0] })
    .add('brass', box(0.086, 0.0014, 0.05, 0.0006), { p: [0.006, 0.0125, -0.022] })
    .build(),
)

/** Paper takeaway bag. */
export const takeawayBag = model(() => {
  const b = new Builder()
  b.add('cushion', box(0.2, 0.25, 0.11, 0.004), { p: [0, 0.125, 0] })
  b.add('cushion', cushionShape(0.19, 0.03, 0.09), { p: [0, 0.25, 0] })
  for (const z of [-0.03, 0.03]) b.add('rope', new THREE.TorusGeometry(0.035, 0.003, 8, 24, Math.PI), { p: [0, 0.25, z], s: [1, 1.5, 1] })
  return b.build()
})

/** Host stand by the entrance. */
export const hostStand = model(() =>
  new Builder()
    .add('walnut', box(0.62, 1.02, 0.42, 0.01), { p: [0, 0.51, 0] })
    .add('brass', box(0.63, 0.02, 0.43), { p: [0, 0.03, 0] })
    .add('marble', box(0.72, 0.03, 0.5, 0.006), { p: [0, 1.045, 0.01], r: [0.1, 0, 0] })
    .add('brass', box(0.4, 0.004, 0.004), { p: [0, 0.75, 0.214] })
    .build(),
)
