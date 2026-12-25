import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { getQuality } from '../core/quality'
import { CameraRig, type Shot } from './CameraRig'
import { DuskEnvironment } from './Lighting'
import { stageStore } from '../../shell/stageStore'

THREE.DefaultLoadingManager.onProgress = (_, loaded, total) => stageStore.set({ progress: Math.max(stageStore.get().progress, loaded / total) })

const Effects = lazy(() => import('./Effects'))

/** Tells the page once the scene has really been drawn, so the poster can fade away. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === 4) onReady()
  })
  return null
}

export type SceneCanvasProps = {
  shots: Shot[]
  opening?: [number, number, number]
  children: ReactNode
  onReady: () => void
  onLost: () => void
}

/**
 * Has the graphics driver build every material in the background before the first frame. Drawing straight away
 * would make the browser wait for all of them at once and freeze the page for seconds.
 */
function Warmup({ offscreen, onDone }: { offscreen: boolean; onDone: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    // materials are built differently for a render target, which is where the effects draw
    const target = offscreen ? new THREE.WebGLRenderTarget(1, 1) : null
    gl.setRenderTarget(target)
    gl.compile(scene, camera)
    gl.setRenderTarget(null)
    target?.dispose()
    const began = performance.now()
    const id = window.setInterval(() => {
      const programs = (gl.info.programs ?? []) as unknown as { isReady: () => boolean }[]
      if (programs.every((p) => p.isReady()) || performance.now() - began > 20000) {
        window.clearInterval(id)
        onDone()
      }
    }, 40)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

/** The WebGL canvas shared by every page: renderer, camera, reflections, film finish and performance guard. */
export default function SceneCanvas({ shots, opening, children, onReady, onLost }: SceneCanvasProps) {
  const q = getQuality()
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, q.dpr[1]))
  const effects = q.bloom
  const [lean, setLean] = useState(false)
  const [warm, setWarm] = useState(false)
  const drops = useRef(0)
  const wrapper = useRef<HTMLDivElement>(null)
  // while a bright page covers the whole screen, nothing is drawn behind it
  const [seen, setSeen] = useState(true)
  useEffect(() => {
    const open = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? open.add(e.target) : open.delete(e.target)))
      setSeen(open.size > 0)
    }, { rootMargin: '15% 0px' })
    const windows = document.querySelectorAll('main > :not(.sheet, .band), main .room, main .card-section')
    windows.forEach((w) => !w.querySelector('.sheet') && io.observe(w))
    if (!windows.length) return
    return () => io.disconnect()
  }, [])
  const lost = useRef(onLost)
  lost.current = onLost

  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const handler = () => lost.current()
    el.addEventListener('webglcontextlost', handler, true)
    return () => el.removeEventListener('webglcontextlost', handler, true)
  }, [])

  return (
    <div ref={wrapper} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        dpr={dpr}
        frameloop={warm && seen ? 'always' : 'never'}
        shadows={q.shadows ? 'soft' : false}
        gl={{ antialias: !effects, powerPreference: 'high-performance', toneMapping: effects ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping, stencil: false }}
        camera={{ near: 0.03, far: 160, fov: 38 }}
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
      >
        <color attach="background" args={['#0a1420']} />
        <PerformanceMonitor
          bounds={() => [36, 75]}
          onDecline={() => {
            drops.current++
            setDpr((d) => Math.max(q.dpr[0], d * 0.8))
            if (drops.current >= 3) setLean(true)
          }}
        />
        <CameraRig shots={shots} opening={opening} />
        <Suspense fallback={null}>
          <DuskEnvironment />
          {children}
          {effects && <Effects lean={lean} />}
          <Warmup offscreen={effects} onDone={() => setWarm(true)} />
          <Ready onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  )
}
