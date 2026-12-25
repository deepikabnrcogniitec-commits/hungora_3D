import * as THREE from 'three'
import { spec, type DishName, type DishSpec, type Relief } from '../../content/dishes'

/** Distance from the centre to the outline in direction (dx, dy). */
function reachOf(edge: DishSpec['edge'], [cx, cy]: [number, number], dx: number, dy: number) {
  if (typeof edge === 'number') return edge
  if (typeof edge[0] === 'number') {
    const [a, b] = edge as [number, number]
    return 1 / Math.hypot(dx / a, dy / b)
  }
  const pts = edge as [number, number][]
  let best = 0
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length]
    const [ex, ey] = [x2 - x1, y2 - y1]
    const det = dx * -ey + ex * dy
    if (Math.abs(det) < 1e-9) return
    const [px, py] = [x1 - cx, y1 - cy]
    const t = (px * -ey + ex * py) / det
    const s = (dx * py - dy * px) / det
    if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.max(best, t)
  })
  return best
}

const ease = (t: number) => {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}

function heightOf(relief: Relief[], x: number, y: number) {
  let top = 0
  for (const r of relief) {
    if ('dome' in r) {
      const [cx, cy, rad, h] = r.dome
      const d = Math.hypot(x - cx, y - cy) / rad
      if (d < 1) top = Math.max(top, h * Math.sqrt(1 - d * d))
    } else if ('cup' in r) {
      const [cx, cy, rad, h, full = 0.8] = r.cup
      const d = Math.hypot(x - cx, y - cy) / rad
      if (d < 0.9) top = Math.max(top, h * full + h * (1 - full) * ease((d - 0.8) / 0.1))
      else if (d < 1.08) top = Math.max(top, h * (1 - ease((d - 1) / 0.08)))
    } else {
      const [ax, ay, ar, bx, by, br, h] = r.roll
      const [ex, ey] = [bx - ax, by - ay]
      const t = Math.min(1.12, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
      const rad = ar + (br - ar) * t
      const d = Math.hypot(x - ax - ex * t, y - ay - ey * t) / rad
      if (d < 1) top = Math.max(top, h * (0.25 + 0.75 * Math.min(1, rad / Math.max(ar, br))) * Math.sqrt(1 - d * d))
    }
  }
  return top
}

const built = new Map<string, THREE.BufferGeometry>()

/** The dish as one surface, lying on y = 0 with the bottom of its photo towards the guest at +z. */
export function dishGeometry(name: DishName, detail: number): THREE.BufferGeometry {
  const key = name + detail
  const ready = built.get(key)
  if (ready) return ready
  const d = spec(name)
  const [w, h] = d.size
  const [cx, cy] = d.centre
  const across = typeof d.edge === 'number' ? d.edge : typeof d.edge[0] === 'number' ? (d.edge as [number, number])[0] : Math.max(...(d.edge as [number, number][]).map(([x]) => Math.abs(x - cx)))
  const m = d.reach / across
  const rings = Math.round(64 * detail)
  const segs = Math.round(132 * detail)
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  for (let j = 0; j <= rings + 1; j++) {
    const under = j > rings
    const t = under ? 1 : j / rings
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2
      const [dx, dy] = [Math.cos(a), Math.sin(a)]
      const r = reachOf(d.edge, d.centre, dx, dy) * t
      const [x, y] = [cx + dx * r, cy + dy * r]
      // a shallow well that climbs to the rim, then rolls over it
      const plate = 0.003 + d.rim * ease((t - 0.8) / 0.17) - 0.002 * ease((t - 0.97) / 0.03)
      const lift = under ? 0 : Math.max(plate, 0.003 + heightOf(d.relief, x, y) * ease((1 - t) / 0.05))
      const tuck = under ? 0.86 : 1
      pos.push((x - cx) * m * tuck, lift, (y - cy) * m * tuck)
      uv.push(x / w, 1 - y / h)
    }
  }
  for (let j = 0; j <= rings; j++) {
    for (let i = 0; i < segs; i++) {
      const a = j * (segs + 1) + i
      const b = a + segs + 1
      index.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  built.set(key, g)
  return g
}
