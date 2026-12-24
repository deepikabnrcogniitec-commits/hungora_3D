import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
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

/** The WebGL canvas shared by every page: renderer, camera, reflections, film finish and performance guard. */
export default function SceneCanvas({ shots, opening, children, onReady, onLost }: SceneCanvasProps) {
  const q = getQuality()
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, q.dpr[1]))
  const [effects, setEffects] = useState(q.bloom)
  const drops = useRef(0)
  const wrapper = useRef<HTMLDivElement>(null)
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
            if (drops.current >= 3) setEffects(false)
          }}
        />
        <CameraRig shots={shots} opening={opening} />
        <Suspense fallback={null}>
          <DuskEnvironment />
          {children}
          {effects && <Effects />}
          <Ready onReady={onReady} />
        </Suspense>
        <ToneMap film={!effects} />
      </Canvas>
    </div>
  )
}

/** Hands tone mapping back to the renderer when the effects are dropped. */
function ToneMap({ film }: { film: boolean }) {
  useFrame(({ gl }) => {
    const want = film ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping
    if (gl.toneMapping !== want) gl.toneMapping = want
  })
  return null
}
