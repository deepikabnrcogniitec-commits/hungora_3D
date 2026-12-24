/** Decides how much 3D a visitor's device should be asked to draw. */
export type Tier = 'none' | 'low' | 'mid' | 'high'

export type Quality = {
  tier: Tier
  dpr: [number, number]
  /** side length of generated textures */
  texture: number
  shadows: boolean
  shadowMap: number
  /** ambient occlusion + reflective floor */
  rich: boolean
  bloom: boolean
  /** multiplier for leaves, rice grains and other scattered detail */
  detail: number
  /** real point lights inside the scenes */
  lights: number
}

const presets: Record<Exclude<Tier, 'none'>, Omit<Quality, 'tier'>> = {
  low: { dpr: [0.75, 1.25], texture: 256, shadows: false, shadowMap: 0, rich: false, bloom: false, detail: 0.35, lights: 2 },
  mid: { dpr: [0.9, 1.5], texture: 512, shadows: true, shadowMap: 1024, rich: false, bloom: true, detail: 0.65, lights: 3 },
  high: { dpr: [1, 1.75], texture: 512, shadows: true, shadowMap: 2048, rich: true, bloom: true, detail: 1, lights: 5 },
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Reads the GPU name once, and reports null when WebGL 2 is unavailable. */
function gpuName(): string | null {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return null
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return name.toLowerCase()
  } catch {
    return null
  }
}

function detect(): Tier {
  // ?quality=low|mid|high|none overrides detection, for testing and support.
  const forced = new URLSearchParams(window.location.search).get('quality')
  if (forced === 'none' || forced === 'low' || forced === 'mid' || forced === 'high') return forced

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? '')) return 'none'
  const gpu = gpuName()
  if (gpu === null || /swiftshader|llvmpipe|software|basic render/.test(gpu)) return 'none'

  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 8
  const touch = window.matchMedia('(pointer: coarse)').matches
  if (memory <= 2 || cores <= 2) return 'none'
  if (touch) return memory >= 6 && cores >= 6 ? 'mid' : 'low'
  if (/nvidia|geforce|radeon rx|radeon pro|apple m\d|arc/.test(gpu)) return 'high'
  return memory >= 8 && cores >= 8 ? 'mid' : 'low'
}

let cached: Quality | null = null
export function getQuality(): Quality {
  if (cached) return cached
  const tier = detect()
  cached = tier === 'none' ? { tier, ...presets.low } : { tier, ...presets[tier] }
  return cached
}
