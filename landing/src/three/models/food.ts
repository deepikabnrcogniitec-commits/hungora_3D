import * as THREE from 'three'
import { Builder, box, cyl, lathe, model, surface } from '../core/geometry'
import { random } from '../core/noise'

const bowl = (r: number, h: number) =>
  lathe([[0, 0], [r * 0.6, 0], [r * 0.72, h * 0.08], [r * 0.97, h * 0.75], [r, h], [r * 0.965, h], [r * 0.93, h * 0.75], [r * 0.68, h * 0.13], [0, h * 0.08]], 40)
/** Liquid or mash that almost fills a bowl, with a slightly domed surface. */
const fill = (r: number, h: number, dome = 0.06) =>
  lathe([[r * 0.7, h * 0.3], [r * 0.93, h * 0.76], [r * 0.84, h * (0.78 + dome * 0.4)], [r * 0.5, h * (0.78 + dome)], [0, h * (0.8 + dome)]], 36)

const blobby = (r: number, seed: number, amount = 0.18) => {
  const g = new THREE.IcosahedronGeometry(r, 3)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i) / r, pos.getY(i) / r, pos.getZ(i) / r]
    const k = 1 + amount * (Math.sin(x * 4 + seed) * Math.cos(y * 3.4 + seed * 2) + 0.5 * Math.sin(z * 7 + seed * 3))
    pos.setXYZ(i, x * r * k, y * r * k, z * r * k)
  }
  g.computeVertexNormals()
  return g
}

export const katori = (content: 'sambar' | 'chutney' | 'redchutney' | 'greens', r = 0.042, h = 0.036) => {
  const b = new Builder().add('steel', bowl(r, h)).add(content, fill(r, h))
  const rnd = random(content.length * 7)
  if (content === 'sambar') {
    for (let i = 0; i < 5; i++) b.add(i % 2 ? 'carrot' : 'greens', box(0.009, 0.005, 0.012, 0.002), { p: [(rnd() - 0.5) * r, h * 0.86, (rnd() - 0.5) * r], r: [rnd(), rnd() * 3, 0] })
  }
  if (content === 'chutney') {
    for (let i = 0; i < 9; i++) b.add('soil', new THREE.SphereGeometry(0.0014, 6, 6), { p: [(rnd() - 0.5) * r, h * 0.87, (rnd() - 0.5) * r] })
    b.add('greens', surface(4, 2, (u, v) => [(u - 0.5) * 0.02, h * 0.88 + Math.sin(u * 3) * 0.003, (v - 0.5) * 0.007 * Math.sin(u * Math.PI)]))
  }
  return b.build()
}

/** Idli, vada, sambar and two chutneys on a banana leaf over a steel plate. */
export const idliPlate = model(() => {
  const b = new Builder()
  b.add('steel', lathe([[0, 0.003], [0.13, 0.003], [0.15, 0.022], [0.153, 0.022], [0.151, 0.018], [0.133, 0], [0, 0]], 64))
  b.add('leafplate', surface(20, 8, (u, v) => [(u - 0.5) * 0.23, 0.0065 + Math.pow(Math.abs(v - 0.5) * 2, 2) * 0.004 + Math.sin(u * 9) * 0.0008, (v - 0.5) * 0.17]))
  const idli = lathe([[0, 0], [0.026, 0.002], [0.036, 0.009], [0.037, 0.012], [0.03, 0.021], [0.016, 0.0265], [0, 0.028]], 36)
  b.add('idli', idli, { p: [-0.052, 0.008, 0.03] })
  b.add('idli', idli, { p: [0.012, 0.008, 0.052], r: [0, 1, 0] })
  b.add('idli', idli, { p: [-0.022, 0.029, 0.036], r: [0.22, 2, -0.1], s: 0.97 })
  const vada = new THREE.TorusGeometry(0.023, 0.0145, 18, 40)
  b.add('vada', vada, { p: [0.068, 0.021, 0.012], r: [Math.PI / 2, 0, 0.4] })
  b.add('vada', vada, { p: [0.084, 0.03, -0.018], r: [Math.PI / 2 - 0.5, 0.2, 1.2], s: 0.96 })
  b.use(katori('sambar'), { p: [-0.062, 0.008, -0.046] })
  b.use(katori('chutney', 0.032, 0.026), { p: [0.018, 0.008, -0.055] })
  b.use(katori('redchutney', 0.028, 0.024), { p: [0.078, 0.008, -0.072] })
  return b.build()
})

/** A crisp paper dosa rolled into a long cone, with chutneys. */
export const dosaPlate = model(() => {
  const b = new Builder()
  b.add('slate', lathe([[0, 0.003], [0.15, 0.003], [0.168, 0.014], [0.17, 0.014], [0.168, 0.01], [0.152, 0], [0, 0]], 64))
  const roll = surface(72, 40, (u, v) => {
    const a = u * Math.PI * 2 * 1.35 - 0.6
    const r = (0.021 + v * 0.021) * (1 + u * 0.12) + Math.sin(v * 21 + u * 5) * 0.0007
    return [(v - 0.5) * 0.36, r + Math.cos(a) * r * 0.86, Math.sin(a) * r]
  })
  b.add('dosa', roll, { p: [0, 0.006, 0.03], r: [0, 0.18, 0] })
  b.use(katori('sambar', 0.036, 0.032), { p: [-0.075, 0.005, -0.065] })
  b.use(katori('chutney', 0.03, 0.026), { p: [0.005, 0.005, -0.085] })
  b.use(katori('redchutney', 0.028, 0.024), { p: [0.075, 0.005, -0.07] })
  return b.build()
})

/** The copper handi and garnish of a biryani. The rice itself is scattered by <Rice>. */
export const biryaniPot = model(() => {
  const b = new Builder()
  b.add('copper', lathe([[0, 0], [0.07, 0], [0.105, 0.02], [0.122, 0.055], [0.114, 0.082], [0.12, 0.094], [0.128, 0.096], [0.126, 0.1], [0.116, 0.097], [0.109, 0.082], [0.116, 0.055], [0.1, 0.024], [0, 0.006]], 56))
  for (const s of [-1, 1]) b.add('brass', new THREE.TorusGeometry(0.019, 0.0042, 10, 24, Math.PI), { p: [s * 0.122, 0.074, 0], r: [0, s > 0 ? 0 : Math.PI, -Math.PI / 2] })
  b.add('carrot', lathe([[0.112, 0.07], [0.1, 0.086], [0.06, 0.102], [0, 0.11]], 32))
  const rnd = random(77)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + 0.4
    b.add('vada', blobby(0.021, i, 0.2), { p: [Math.cos(a) * 0.052, 0.108, Math.sin(a) * 0.052], r: [i, i * 2, 0], s: [1.3, 0.8, 0.95] })
  }
  for (let i = 0; i < 30; i++) {
    const a = rnd() * 6.28
    const r = Math.sqrt(rnd()) * 0.082
    b.add('onion', new THREE.TorusGeometry(0.008 + rnd() * 0.005, 0.0011, 5, 12, 2.4 + rnd() * 2), { p: [Math.cos(a) * r, 0.119 - r * 0.2 + rnd() * 0.006, Math.sin(a) * r], r: [rnd() * 3, rnd() * 3, rnd() * 3] })
  }
  for (let i = 0; i < 12; i++) {
    const a = rnd() * 6.28
    const r = Math.sqrt(rnd()) * 0.07
    b.add('greens', surface(4, 2, (u, v) => [(u - 0.5) * 0.019, Math.sin(u * 3.1) * 0.004, (v - 0.5) * 0.012 * Math.sin(u * Math.PI)]), { p: [Math.cos(a) * r, 0.125 - r * 0.18, Math.sin(a) * r], r: [rnd() - 0.5, rnd() * 6, rnd() - 0.5] })
  }
  return b.build()
})

/** Filter coffee in its steel tumbler and davara. */
export const filterCoffee = model(() =>
  new Builder()
    .add('steel', lathe([[0, 0], [0.032, 0], [0.042, 0.004], [0.046, 0.032], [0.052, 0.034], [0.052, 0.0355], [0.045, 0.034], [0.04, 0.006], [0, 0.003]], 40))
    .add('steel', lathe([[0, 0.004], [0.023, 0.004], [0.026, 0.07], [0.0335, 0.078], [0.0335, 0.08], [0.0255, 0.072], [0.0222, 0.006], [0, 0.006]], 40))
    .add('foam', lathe([[0.025, 0.066], [0.02, 0.0695], [0, 0.071]], 28))
    .build(),
)

/** A bowl of curry with a spoonful of garnish. */
export const curryBowl = model(() => {
  const b = new Builder().add('brass', bowl(0.07, 0.056)).add('sambar', fill(0.07, 0.056, 0.03))
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05
    b.add(i % 3 === 0 ? 'redchutney' : 'idli', blobby(0.012, i + 4, 0.12), { p: [Math.cos(a) * 0.032, 0.046, Math.sin(a) * 0.032], s: [1.2, 0.7, 1] })
  }
  b.add('greens', blobby(0.007, 2, 0.4), { p: [0, 0.052, 0], s: [1.8, 0.6, 1.4] })
  return b.build()
})

/** A covered serving dish, used where a table is laid but not yet served. */
export const cloche = model(() =>
  new Builder()
    .add('steel', lathe([[0.13, 0.012], [0.13, 0.02], [0.12, 0.06], [0.09, 0.1], [0.04, 0.122], [0, 0.126]], 56))
    .add('brass', new THREE.SphereGeometry(0.012, 16, 12), { p: [0, 0.138, 0] })
    .add('steel', cyl(0.145, 0.14, 0.012, 56), { p: [0, 0.006, 0] })
    .build(),
)
