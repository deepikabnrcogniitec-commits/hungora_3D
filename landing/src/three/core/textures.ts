import * as THREE from 'three'
import { fbm, random } from './noise'
import { getQuality } from './quality'

type RGB = [number, number, number]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const step = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Paints a texture pixel by pixel. */
function paint(size: number, colour: boolean, at: (i: number, u: number, v: number) => RGB) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      const c = at(i, x / size, y / size)
      img.data[i * 4] = c[0]
      img.data[i * 4 + 1] = c[1]
      img.data[i * 4 + 2] = c[2]
      img.data[i * 4 + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return finish(canvas, colour)
}

function finish(canvas: HTMLCanvasElement, colour: boolean) {
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  if (colour) t.colorSpace = THREE.SRGBColorSpace
  return t
}

const grey = (v: number): RGB => [v * 255, v * 255, v * 255]

/** Each texture is generated the first time a scene asks for it, then reused everywhere. */
function once<T>(make: () => T) {
  let value: T | undefined
  return () => (value ??= make())
}

const size = () => getQuality().texture

export const marble = once(() => {
  const n = size()
  const warp = fbm(n, 3, 3, 5, 11)
  const vein = fbm(n, 4, 4, 5, 23)
  const fine = fbm(n, 9, 9, 4, 37)
  return paint(n, true, (i) => {
    const v = Math.pow(1 - Math.abs(2 * vein[i] - 1 + (warp[i] - 0.5) * 0.9), 14)
    const f = Math.pow(1 - Math.abs(2 * fine[i] - 1), 16) * 0.35
    const base = mix([238, 234, 226], [219, 214, 206], step(0.35, 0.7, warp[i]))
    return mix(mix(base, [139, 132, 126], clamp(v * 0.85)), [176, 148, 108], clamp(f))
  })
})

export const walnut = once(() => {
  const n = size()
  const grain = fbm(n, 28, 2, 4, 5)
  const bend = fbm(n, 3, 2, 3, 9)
  return paint(n, true, (i, u) => {
    const ring = 0.5 + 0.5 * Math.sin((u * 9 + bend[i] * 3.4) * Math.PI * 2)
    const t = clamp(ring * 0.45 + grain[i] * 0.7 - 0.1)
    return mix([56, 41, 29], [124, 94, 66], t)
  })
})

/** Long floorboards, each with its own shade and grain. One tile covers 8 boards. */
export const planks = once(() => {
  const n = size() * 2
  const grain = fbm(n, 60, 4, 4, 15)
  const rnd = random(8)
  const boards = Array.from({ length: 8 }, () => ({ shade: rnd(), cut: rnd(), slide: Math.floor(rnd() * n) }))
  return paint(n, true, (i, u, v) => {
    const b = Math.min(7, Math.floor(u * 8))
    const x = (u * 8) % 1
    const { shade, cut, slide } = boards[b]
    const along = (v + cut) % 1
    const half = along > 0.5 ? 0.22 : 0
    const g = grain[(i + slide * n) % (n * n)]
    const t = clamp(0.18 + shade * 0.42 + half + (g - 0.5) * 0.9)
    const joint = x < 0.02 || x > 0.98 || along % 0.5 < 0.0025 ? 0.35 : 1
    const c = mix([56, 42, 31], [130, 100, 73], t)
    return [c[0] * joint, c[1] * joint, c[2] * joint]
  })
})

/** Large stone tiles for the floors, with thin joints. */
export const stone = once(() => {
  const n = size()
  const cloud = fbm(n, 4, 4, 5, 51)
  const vein = fbm(n, 3, 3, 5, 67)
  return paint(n, true, (i, u, v) => {
    const tile = (Math.floor(u * 2) + Math.floor(v * 2)) % 2
    const j = Math.min((u * 2) % 1, 1 - ((u * 2) % 1), (v * 2) % 1, 1 - ((v * 2) % 1))
    const crack = Math.pow(1 - Math.abs(2 * vein[i] - 1), 18)
    let c = mix([74, 63, 55], [122, 106, 92], clamp(cloud[i] * 1.3 - 0.15 + tile * 0.07))
    c = mix(c, [176, 150, 118], crack * 0.45)
    return mix([30, 26, 23], c, step(0.002, 0.007, j))
  })
})

export const linen = once(() => {
  const n = size()
  const slub = fbm(n, 6, 40, 2, 81)
  const slub2 = fbm(n, 40, 6, 2, 83)
  const threads = n / 4
  return paint(n, false, (i, u, v) => {
    const a = Math.sin(u * threads * Math.PI * 2) * 0.5 + 0.5
    const b = Math.sin(v * threads * Math.PI * 2) * 0.5 + 0.5
    return grey(clamp(0.25 + a * b * 0.4 + (slub[i] + slub2[i]) * 0.22))
  })
})

export const plaster = once(() => {
  const n = size()
  const a = fbm(n, 5, 5, 6, 91)
  return paint(n, false, (i) => grey(a[i]))
})

/** Fine lumpy bump for food surfaces. */
export const crumb = once(() => {
  const n = 256
  const a = fbm(n, 16, 16, 4, 131)
  return paint(n, false, (i) => grey(clamp(a[i] * 1.5 - 0.25)))
})

export const dosa = once(() => {
  const n = 512
  const a = fbm(n, 6, 6, 5, 141)
  const b = fbm(n, 24, 24, 3, 149)
  return paint(n, true, (i, u, v) => {
    const r = Math.hypot(u - 0.5, v - 0.5) * 2
    const rings = 0.5 + 0.5 * Math.sin(r * 60 + a[i] * 8)
    const t = clamp(a[i] * 1.1 + b[i] * 0.35 - 0.38 + rings * 0.1)
    return mix([242, 200, 122], [168, 88, 30], t)
  })
})

export const bananaLeaf = once(() => {
  const n = 512
  const a = fbm(n, 5, 5, 4, 151)
  return paint(n, true, (i, u, v) => {
    const veins = 0.5 + 0.5 * Math.sin((u * 46 + Math.abs(v - 0.5) * 5) * Math.PI * 2)
    const rib = Math.exp(-Math.pow((v - 0.5) * 60, 2))
    const base = mix([38, 84, 26], [86, 134, 46], clamp(a[i] * 0.8 + veins * 0.22))
    return mix(base, [176, 196, 112], rib * 0.8)
  })
})

/** Soft round falloff: grounding shadows under furniture and glows around lamps. */
export const blob = once(() => {
  const n = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,.55)')
  g.addColorStop(0.75, 'rgba(255,255,255,.14)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, n, n)
  return finish(canvas, true)
})

/** Hand-glazed kitchen tiles, stacked upright, each a slightly different cream. */
export const tiles = once(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#a08a72'
  ctx.fillRect(0, 0, 512, 512)
  const rnd = random(11)
  const w = 512 / 12
  const h = 512 / 4
  for (let x = 0; x < 12; x++) {
    for (let y = 0; y < 4; y++) {
      const l = 74 + rnd() * 13
      const g = ctx.createLinearGradient(x * w, y * h, x * w + w, y * h + h)
      g.addColorStop(0, `hsl(${33 + rnd() * 8} 46% ${l + 4}%)`)
      g.addColorStop(1, `hsl(${30 + rnd() * 8} 42% ${l - 5}%)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(x * w + 1.6, y * h + 1.6, w - 3.2, h - 3.2, 4)
      ctx.fill()
    }
  }
  return finish(canvas, true)
})

/** Flames seen through the mouth of the oven. */
export const fire = once(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#1c0702'
  ctx.fillRect(0, 0, 256, 256)
  const bed = ctx.createRadialGradient(128, 130, 4, 128, 130, 130)
  bed.addColorStop(0, '#ff9a35')
  bed.addColorStop(0.45, '#b8400c')
  bed.addColorStop(1, 'rgba(40,8,0,0)')
  ctx.fillStyle = bed
  ctx.fillRect(0, 0, 256, 256)
  const rnd = random(5)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 26; i++) {
    const x = 52 + rnd() * 152
    const tall = 34 + rnd() * 64 * (1 - Math.abs(x - 128) / 110)
    const w = 7 + rnd() * 11
    const g = ctx.createLinearGradient(0, 130, 0, 130 - tall)
    g.addColorStop(0, 'rgba(255,214,120,0.55)')
    g.addColorStop(0.5, 'rgba(255,120,20,0.4)')
    g.addColorStop(1, 'rgba(200,40,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(x - w, 132)
    ctx.quadraticCurveTo(x - w, 130 - tall * 0.5, x + (rnd() - 0.5) * 16, 130 - tall)
    ctx.quadraticCurveTo(x + w, 130 - tall * 0.5, x + w, 132)
    ctx.fill()
  }
  return finish(canvas, true)
})

/** Draws text or simple UI on a card, for menus, table signs and phone screens. */
export function drawCard(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const t = finish(canvas, true)
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}
