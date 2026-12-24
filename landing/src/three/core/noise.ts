/** Small seeded random + tileable fractal noise, used to paint every surface texture in the scenes. */
export function random(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Tileable fractal noise in 0..1, as a size × size field. fx / fy are the base frequencies. */
export function fbm(size: number, fx: number, fy: number, octaves: number, seed: number): Float32Array {
  const out = new Float32Array(size * size)
  let amp = 1
  let total = 0
  for (let o = 0; o < octaves; o++) {
    const px = fx << o
    const py = fy << o
    const rnd = random(seed + o * 101)
    const lattice = new Float32Array(px * py)
    for (let i = 0; i < lattice.length; i++) lattice[i] = rnd()
    const x0 = new Int32Array(size)
    const x1 = new Int32Array(size)
    const tx = new Float32Array(size)
    for (let x = 0; x < size; x++) {
      const u = (x / size) * px
      const i = Math.floor(u)
      const f = u - i
      x0[x] = i % px
      x1[x] = (i + 1) % px
      tx[x] = f * f * (3 - 2 * f)
    }
    for (let y = 0; y < size; y++) {
      const v = (y / size) * py
      const j = Math.floor(v)
      const f = v - j
      const ty = f * f * (3 - 2 * f)
      const r0 = (j % py) * px
      const r1 = ((j + 1) % py) * px
      for (let x = 0; x < size; x++) {
        const a = lattice[r0 + x0[x]]
        const b = lattice[r0 + x1[x]]
        const c = lattice[r1 + x0[x]]
        const d = lattice[r1 + x1[x]]
        const top = a + (b - a) * tx[x]
        const bottom = c + (d - c) * tx[x]
        out[y * size + x] += (top + (bottom - top) * ty) * amp
      }
    }
    total += amp
    amp *= 0.5
  }
  for (let i = 0; i < out.length; i++) out[i] /= total
  return out
}
