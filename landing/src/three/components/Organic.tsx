import * as THREE from 'three'
import { Scatter, type Scattered } from './Batch'
import { leaf } from '../models/decor'
import { random } from '../core/noise'
import { getQuality } from '../core/quality'

type Bush = { at: [number, number, number]; size: [number, number, number]; count: number; leaf?: number }

/** Leafy planting: every bush on screen shares one draw call. */
export function Foliage({ bushes, seed = 1 }: { bushes: Bush[]; seed?: number }) {
  return (
    <Scatter
      part={leaf()[0]}
      cast={getQuality().tier === 'high'}
      make={() => {
        const rnd = random(seed)
        const out: Scattered[] = []
        for (const b of bushes) {
          const n = Math.round(b.count * getQuality().detail)
          const scale = (b.leaf ?? 0.17) / Math.sqrt(Math.max(0.45, getQuality().detail))
          for (let i = 0; i < n; i++) {
            const a = rnd() * Math.PI * 2
            const e = Math.acos(rnd())
            const k = 0.5 + rnd() * 0.5
            const dir = new THREE.Vector3(Math.sin(e) * Math.cos(a), Math.cos(e), Math.sin(e) * Math.sin(a))
            const p = new THREE.Vector3(b.at[0] + dir.x * b.size[0] * k, b.at[1] + dir.y * b.size[1] * k, b.at[2] + dir.z * b.size[2] * k)
            const s = scale * (0.6 + rnd() * 0.7)
            out.push({
              p,
              r: new THREE.Euler(0.5 + e * 0.8 + (rnd() - 0.5) * 0.9, -a + Math.PI / 2 + (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.8, 'YXZ'),
              s: new THREE.Vector3(s, s, s),
              c: new THREE.Color().setHSL(0.25 + rnd() * 0.06, 0.42 + rnd() * 0.2, 0.09 + rnd() * 0.12 + k * 0.05),
            })
          }
        }
        return out
      }}
    />
  )
}

const grain = { geo: new THREE.CapsuleGeometry(0.0011, 0.0062, 3, 6), mat: 'rice' as const }

/** Grains of rice heaped into a dome. `spice` 0 is plain steamed rice, 1 is saffron biryani. */
export function Rice({ at, radius, height, count, spice = 0, seed = 5 }: { at: [number, number, number]; radius: number; height: number; count: number; spice?: number; seed?: number }) {
  return (
    <Scatter
      part={grain}
      make={() => {
        const rnd = random(seed)
        const n = Math.round(count * Math.max(0.55, getQuality().detail))
        const size = 1 / Math.sqrt(Math.max(0.55, getQuality().detail))
        return Array.from({ length: n }, () => {
          const a = rnd() * Math.PI * 2
          const r = Math.sqrt(rnd())
          const y = height * Math.pow(1 - r * r, 0.7) + (rnd() - 0.5) * 0.004
          const t = rnd()
          const c = new THREE.Color(t < 0.42 * spice ? '#e08a1c' : t < 0.7 * spice ? '#f3bd55' : '#f4ecdb')
          c.offsetHSL(0, 0, (rnd() - 0.5) * 0.07)
          return {
            p: new THREE.Vector3(at[0] + Math.cos(a) * r * radius, at[1] + y, at[2] + Math.sin(a) * r * radius),
            r: new THREE.Euler(Math.PI / 2 + (rnd() - 0.5) * 1.1, rnd() * 6.28, rnd() * 6.28),
            s: new THREE.Vector3(size, size * (0.8 + rnd() * 0.45), size),
            c,
          }
        })
      }}
    />
  )
}
