import * as THREE from 'three'
import { Builder, box, cyl, lathe, model } from '../core/geometry'
import { random } from '../core/noise'
import { candle } from './tableware'

/** Tall bronze lantern with a candle inside. */
export const lantern = model(() => {
  const b = new Builder()
  const w = 0.2
  const h = 0.38
  b.add('bronze', box(w + 0.03, 0.018, w + 0.03), { p: [0, 0.009, 0] })
  b.add('bronze', box(w + 0.03, 0.018, w + 0.03), { p: [0, h, 0] })
  b.add('bronze', box(w * 0.6, 0.02, w * 0.6), { p: [0, h + 0.018, 0] })
  b.add('bronze', new THREE.TorusGeometry(0.035, 0.005, 8, 24), { p: [0, h + 0.05, 0] })
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.add('bronze', box(0.013, h, 0.013), { p: [(x * w) / 2, h / 2, (z * w) / 2] })
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    b.add('pane', new THREE.PlaneGeometry(w - 0.012, h - 0.02), { p: [(Math.sin(a) * w) / 2, h / 2, (Math.cos(a) * w) / 2], r: [0, a, 0] })
  }
  b.use(candle(), { p: [0, 0.018, 0], s: [1.25, 1.45, 1.25] })
  return b.build()
})

export const pendant = model(() =>
  new Builder()
    .add('black', cyl(0.004, 0.004, 2, 6), { p: [0, 1.22, 0] })
    .add('brass', lathe([[0, 0.24], [0.028, 0.236], [0.034, 0.2], [0.09, 0.17], [0.16, 0.1], [0.19, 0.012], [0.192, 0], [0.186, 0.004], [0.155, 0.094], [0.086, 0.162], [0, 0.17]], 56))
    .add('bulb', new THREE.SphereGeometry(0.045, 20, 16), { p: [0, 0.075, 0] })
    .build(),
)

export const planterBox = model(() =>
  new Builder()
    .add('planter', box(2.2, 0.5, 0.46, 0.012), { p: [0, 0.27, 0] })
    .add('strip', box(2.1, 0.012, 0.012), { p: [0, 0.012, 0.2] })
    .add('soil', box(2.1, 0.02, 0.38), { p: [0, 0.515, 0] })
    .build(),
)

export const pot = model(() =>
  new Builder()
    .add('planter', lathe([[0, 0], [0.18, 0], [0.24, 0.34], [0.25, 0.38], [0.22, 0.38], [0.21, 0.34], [0, 0.34]], 32))
    .add('soil', cyl(0.21, 0.21, 0.02, 24), { p: [0, 0.34, 0] })
    .build(),
)

export const bottle = model(() =>
  new Builder()
    .add('bottle', lathe([[0, 0], [0.036, 0], [0.038, 0.006], [0.038, 0.19], [0.03, 0.22], [0.0135, 0.245], [0.0135, 0.3], [0.0155, 0.302], [0.0155, 0.312], [0, 0.312]], 20))
    .build(),
)

export const squatBottle = model(() =>
  new Builder()
    .add('amberbottle', lathe([[0, 0], [0.048, 0], [0.05, 0.008], [0.05, 0.13], [0.04, 0.155], [0.016, 0.168], [0.016, 0.205], [0, 0.205]], 20))
    .add('brass', cyl(0.018, 0.018, 0.03, 14), { p: [0, 0.218, 0] })
    .build(),
)

/** One pointed leaf with a fold along its spine, growing up +y. */
export const leaf = model(() => {
  const g = new THREE.BufferGeometry()
  const spine: [number, number][] = [[0, 0], [0.3, 0.02], [0.65, 0.09], [1, 0.24]]
  const width = [0.02, 0.19, 0.15, 0]
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  spine.forEach(([y, z], i) => {
    pos.push(-width[i], y, z + width[i] * 0.35, 0, y, z, width[i], y, z + width[i] * 0.35)
    uv.push(0, y, 0.5, y, 1, y)
  })
  for (let i = 0; i < 3; i++) for (const o of [0, 1]) index.push(i * 3 + o, i * 3 + o + 1, i * 3 + o + 3, i * 3 + o + 1, i * 3 + o + 4, i * 3 + o + 3)
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return new Builder().add('leaf', g).build()
})

/** Small vase of white flowers for the tables. */
export const flowers = model(() => {
  const b = new Builder()
  b.add('glass', lathe([[0, 0], [0.026, 0], [0.036, 0.03], [0.03, 0.075], [0.034, 0.09], [0.032, 0.09], [0.028, 0.074], [0.033, 0.03], [0, 0.006]], 28))
  b.add('water', lathe([[0, 0.007], [0.032, 0.03], [0.03, 0.055], [0, 0.055]], 20))
  const rnd = random(8)
  for (let i = 0; i < 15; i++) {
    const a = rnd() * 6.28
    const r = Math.sqrt(rnd()) * 0.06
    const y = 0.145 + rnd() * 0.05 - r * 0.45
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
    const from = new THREE.Vector3(x * 0.2, 0.02, z * 0.2)
    const to = new THREE.Vector3(x, y, z)
    b.add('greens', new THREE.TubeGeometry(new THREE.LineCurve3(from, to), 1, 0.0014, 5))
    for (let k = 0; k < 6; k++) {
      const pa = (k / 6) * 6.28 + a
      b.add('petal', new THREE.SphereGeometry(0.0105, 8, 6), { p: [x + Math.cos(pa) * 0.0095, y + 0.003, z + Math.sin(pa) * 0.0095], r: [0, -pa, 0.5], s: [1.15, 0.35, 0.75] })
    }
    b.add('foam', new THREE.SphereGeometry(0.0042, 8, 6), { p: [x, y + 0.004, z] })
  }
  return b.build()
})
