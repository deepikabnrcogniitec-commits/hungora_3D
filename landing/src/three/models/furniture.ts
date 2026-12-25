import * as THREE from 'three'
import { Builder, box, cyl, lathe, model, surface, type Part } from '../core/geometry'

const TAU = Math.PI * 2

/** Puffed square cushion, standing upright in the xy plane. */
export function cushionShape(w: number, h: number, t: number) {
  const b = new THREE.BoxGeometry(1, 1, 1, 14, 14, 4)
  const pos = b.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 2
    const y = pos.getY(i) * 2
    const puff = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - y ** 4)))
    const pinch = 1 - 0.07 * (1 - Math.abs(x * y))
    pos.setXYZ(i, (x * w * pinch) / 2, (y * h * pinch) / 2, pos.getZ(i) * t * (0.1 + 0.9 * puff))
  }
  b.computeVertexNormals()
  return b
}

/** Woven rope terrace chair. Origin on the floor, the guest faces +z. */
export const ropeChair = model(() => {
  const b = new Builder()
  const arc = 2.2
  const lowY = 0.4
  const at = (a: number, r: number, y: number) => new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r)
  const rim = (a: number) => 0.6 + 0.2 * Math.pow(Math.max(0, Math.cos((a / arc) * (Math.PI / 2))), 0.8)
  const up = new THREE.Vector3(0, 1, 0)
  const ropes = 46
  for (let i = 0; i <= ropes; i++) {
    const a = -arc + (2 * arc * i) / ropes
    const from = at(a, 0.265, lowY)
    const to = at(a, 0.335, rim(a))
    const dir = to.clone().sub(from)
    const g = cyl(0.0085, 0.0085, dir.length(), 6)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()))
    const mid = from.clone().add(to).multiplyScalar(0.5)
    b.add('rope', g, { p: [mid.x, mid.y, mid.z] })
  }
  const line = (r: number, y: (a: number) => number, radius: number) => {
    const pts = Array.from({ length: 29 }, (_, i) => {
      const a = -arc + (2 * arc * i) / 28
      return at(a, r, y(a))
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, radius, 8)
  }
  b.add('rope', line(0.336, rim, 0.016))
  b.add('rope', line(0.268, () => lowY, 0.014))
  b.add('black', lathe([[0, 0.375], [0.265, 0.375], [0.275, 0.385], [0.275, 0.405], [0, 0.405]], 40))
  b.add('cushion', lathe([[0, 0.4], [0.24, 0.402], [0.262, 0.42], [0.262, 0.445], [0.24, 0.466], [0.15, 0.474], [0, 0.476]], 40))
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    b.add('black', cyl(0.014, 0.01, 0.4, 10), { p: [x * 0.2, 0.19, z * 0.19], r: [z * 0.12, 0, -x * 0.12] })
  }
  b.add('cushion', cushionShape(0.42, 0.3, 0.13), { p: [0, 0.61, -0.19], r: [-0.24, 0, 0] })
  return b.build()
})

/** Blue velvet dining chair with brass legs, as in the Hungora app artwork. The guest faces +z. */
export const velvetChair = model(() => {
  const b = new Builder()
  const arc = 1.95
  const section: [number, number][] = [[0.245, 0.4], [0.252, 0.55], [0.268, 0.96], [0.28, 1], [0.294, 0.96], [0.29, 0.6], [0.262, 0.32], [0.245, 0.4]]
  const shell = surface(48, section.length - 1, (u, v) => {
    const a = -arc + 2 * arc * u
    const top = 0.5 + 0.36 * Math.pow(Math.max(0, Math.cos((a / arc) * (Math.PI / 2))), 0.65)
    const [r, h] = section[Math.round(v * (section.length - 1))]
    const y = h <= 0.4 ? h : 0.4 + ((h - 0.4) / 0.6) * (top - 0.4)
    return [Math.sin(a) * r, y, -Math.cos(a) * r]
  })
  b.add('velvet', shell)
  b.add('velvet', lathe([[0, 0.36], [0.235, 0.362], [0.25, 0.38], [0.252, 0.43], [0.238, 0.458], [0.19, 0.47], [0, 0.476]], 44))
  b.add('velvet', lathe([[0, 0.31], [0.22, 0.312], [0.252, 0.335], [0.255, 0.372], [0, 0.372]], 44))
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    b.add('brass', cyl(0.016, 0.008, 0.34, 12), { p: [x * 0.185, 0.16, z * 0.175], r: [z * 0.2, 0, -x * 0.2] })
  }
  return b.build()
})

const roundTables = new Map<string, Part[]>()
/** Marble or wood pedestal table with a brass edge. */
export function roundTable(radius: number, surfaceOf: 'marble' | 'tablewood' = 'marble'): Part[] {
  const key = radius + surfaceOf
  let parts = roundTables.get(key)
  if (!parts) {
    const r = radius
    const grain = surfaceOf === 'marble' ? 0.7 : 1.6
    const top = lathe([[0, 0.722], [r - 0.004, 0.722], [r - 0.004, 0.744], [r - 0.01, 0.75], [0, 0.75]], 72)
    const pos = top.attributes.position
    const uv = top.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) * grain + 0.5, pos.getZ(i) * (surfaceOf === 'marble' ? grain : 0.55) + 0.5)
    parts = new Builder()
      .add(surfaceOf, top)
      .add('brass', lathe([[r - 0.006, 0.72], [r + 0.003, 0.72], [r + 0.003, 0.746], [r - 0.006, 0.746]], 72))
      .add('bronze', lathe([[0, 0], [r * 0.52, 0], [r * 0.52, 0.012], [0.07, 0.026], [0.05, 0.05], [0.045, 0.7], [0.14, 0.722], [0, 0.722]], 48))
      .add('brass', lathe([[r * 0.52, 0], [r * 0.53, 0.002], [r * 0.53, 0.012], [r * 0.52, 0.013]], 48))
      .build()
    roundTables.set(key, parts)
  }
  return parts
}

/** Square table under a white cloth that falls in soft folds. */
export const clothTable = model(() => {
  const half = 0.47
  const drop = 26
  const cloth = surface(
    192,
    drop + 4,
    (u, v) => {
      const a = u * TAU
      const c = Math.abs(Math.cos(a))
      const s = Math.abs(Math.sin(a))
      const edge = half / Math.pow(Math.pow(c, 9) + Math.pow(s, 9), 1 / 9)
      const row = v * (drop + 4)
      if (row <= 3) return [Math.cos(a) * edge * [0, 0.6, 0.985, 1][Math.round(row)], row >= 3 ? 0.746 : 0.75, Math.sin(a) * edge * [0, 0.6, 0.985, 1][Math.round(row)]]
      const t = (row - 3) / (drop + 1)
      const corner = Math.pow(Math.abs(Math.sin(2 * a)), 5)
      const fold = Math.sin(a * 22 + Math.sin(a * 5) * 1.6) * 0.016 + Math.sin(a * 37 + 1.3) * 0.006
      const r = edge + 0.006 + t * 0.018 + fold * Math.pow(t, 0.8) * (1 + corner) + corner * 0.03 * Math.sin(t * 2.4)
      return [Math.cos(a) * r, 0.746 - t * (0.3 + corner * 0.2), Math.sin(a) * r]
    },
    (u, v) => [u * 5, v],
  )
  // the flat top needs a flat weave, so its texture follows x and z
  const pos = cloth.attributes.position
  const uv = cloth.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0.745) uv.setXY(i, pos.getX(i) * 1.4, pos.getZ(i) * 1.4)
  return new Builder()
    .add('cloth', cloth)
    .add('black', lathe([[0, 0], [0.27, 0], [0.27, 0.014], [0.05, 0.03], [0.04, 0.72], [0, 0.72]], 32))
    .build()
})

/** One 1.6 m run of banquette seating with a channelled back. The guest faces +z. */
export const banquette = model(() => {
  const b = new Builder()
  b.add('darkwood', box(1.6, 0.3, 0.55), { p: [0, 0.15, 0] })
  b.add('velvet', box(1.6, 0.16, 0.58, 0.05), { p: [0, 0.38, 0.02] })
  for (let i = 0; i < 10; i++) {
    const g = new THREE.CapsuleGeometry(0.076, 0.46, 6, 14)
    b.add('velvet', g, { p: [-0.72 + i * 0.16, 0.74, -0.22], s: [1.05, 1, 0.75] })
  }
  return b.build()
})
