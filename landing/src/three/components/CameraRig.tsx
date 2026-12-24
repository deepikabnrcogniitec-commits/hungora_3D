import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../core/quality'

gsap.registerPlugin(ScrollTrigger)

type Vec = [number, number, number]
type Framing = { pos: Vec; look: Vec; fov?: number }

/** One camera position, tied to a section of the page. The camera arrives as that section fills the screen. */
export type Shot = Framing & {
  /** CSS selector of the section */
  at: string
  /** how far through a tall section this shot lands: 0 is its top, 1 its end */
  f?: number
  /** slides the subject sideways to leave room for text: 0.2 moves it a fifth of the screen to the right */
  shift?: number
  /** framing for upright phones; the subject is lifted above the text by `lift` */
  phone?: Partial<Framing> & { lift?: number }
}

const read = (s: Shot, upright: boolean) => {
  const f = { ...s, ...(upright ? s.phone : null) }
  const fov = upright ? (s.phone?.fov ?? (s.fov ?? 38) * 1.3) : (s.fov ?? 38)
  return {
    px: f.pos[0], py: f.pos[1], pz: f.pos[2],
    lx: f.look[0], ly: f.look[1], lz: f.look[2],
    fov,
    shift: upright ? 0 : (s.shift ?? 0),
    lift: upright ? (s.phone?.lift ?? 0.14) : 0,
  }
}

/** Flies the camera between the page's shots as the visitor scrolls, with a slow opening move and pointer parallax. */
export function CameraRig({ shots, opening }: { shots: Shot[]; opening?: Vec }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const upright = useThree((s) => s.size.width / s.size.height < 0.85)
  const calm = useMemo(prefersReducedMotion, [])
  const state = useRef(read(shots[0], upright))
  const intro = useRef({ k: opening && !calm && window.scrollY < 80 ? 1 : 0 })
  const pointer = useRef({ x: 0, y: 0 })
  /** when the shots change under the visitor, how far the camera still has to glide to reach the new ones */
  const glide = useRef({ k: 0, from: read(shots[0], upright), built: false })

  useEffect(() => {
    let timeline: gsap.core.Timeline | null = null
    let pending = 0

    const keyframes = () => {
      const view = window.innerHeight
      const max = Math.max(1, document.documentElement.scrollHeight - view)
      return shots
        .flatMap((s) => {
          const el = document.querySelector<HTMLElement>(s.at)
          if (!el) return []
          const r = el.getBoundingClientRect()
          const y = r.top + window.scrollY + (s.f ?? 0) * Math.max(0, r.height - view)
          return [{ y: Math.min(max, Math.max(0, y)), to: read(s, upright) }]
        })
        .sort((a, b) => a.y - b.y)
    }

    const build = () => {
      const frames = keyframes()
      if (!frames.length) return
      const was = { ...state.current }
      timeline?.scrollTrigger?.kill()
      timeline?.kill()
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      timeline = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: { start: 0, end: max, scrub: calm ? true : 1.1 },
      })
      Object.assign(state.current, frames[0].to)
      timeline.set(state.current, frames[0].to, 0)
      for (let i = 1; i < frames.length; i++) {
        const from = frames[i - 1]
        const span = Math.max(1, frames[i].y - from.y)
        // Reduced motion: cut to the next view instead of flying there.
        if (calm) timeline.set(state.current, frames[i].to, from.y + span * 0.6)
        else timeline.fromTo(state.current, from.to, { ...frames[i].to, duration: span, immediateRender: false }, from.y)
      }
      timeline.set({}, {}, max)
      timeline.progress(Math.min(1, window.scrollY / max))
      const g = glide.current
      if (g.built && !calm) {
        const left = g.k
        for (const key of Object.keys(was) as (keyof typeof was)[]) g.from[key] = was[key] + g.from[key] * left - state.current[key]
        gsap.fromTo(g, { k: 1 }, { k: 0, duration: 1.3, ease: 'power2.out', overwrite: true })
      }
      g.built = true
    }

    // Accordions, images and API data change the page height, so shots are re-measured whenever it does.
    const observer = new ResizeObserver(() => {
      window.clearTimeout(pending)
      pending = window.setTimeout(build, 140)
    })
    build()
    observer.observe(document.body)

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    if (!calm) window.addEventListener('pointermove', move, { passive: true })
    const arrive = intro.current.k ? gsap.to(intro.current, { k: 0, duration: 3.6, ease: 'power3.out', delay: 0.15 }) : null

    return () => {
      window.clearTimeout(pending)
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      timeline?.scrollTrigger?.kill()
      timeline?.kill()
      arrive?.kill()
    }
  }, [shots, upright, calm])

  const side = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const sway = useRef({ x: 0, y: 0 })

  useFrame(({ clock, size }, dt) => {
    const s = { ...state.current }
    const g = glide.current
    if (g.k) for (const key of Object.keys(s) as (keyof typeof s)[]) s[key] += g.from[key] * g.k
    const k = intro.current.k
    const ease = 1 - Math.exp(-dt * 2.4)
    sway.current.x += (pointer.current.x - sway.current.x) * ease
    sway.current.y += (pointer.current.y - sway.current.y) * ease

    camera.position.set(s.px, s.py, s.pz)
    look.set(s.lx, s.ly, s.lz)
    const reach = camera.position.distanceTo(look)
    side.subVectors(look, camera.position).cross(camera.up).normalize()
    const t = calm ? 0 : clock.elapsedTime
    camera.position.addScaledVector(side, reach * (sway.current.x * 0.035 + Math.sin(t * 0.21) * 0.008))
    camera.position.y += reach * (-sway.current.y * 0.018 + Math.sin(t * 0.17) * 0.005)
    if (opening && k) camera.position.add(side.set(opening[0] * k, opening[1] * k, opening[2] * k))
    camera.lookAt(look)
    camera.fov = s.fov
    const { width: w, height: h } = size
    camera.setViewOffset(w, h, -s.shift * w, s.lift * h, w, h)
  })

  return null
}
