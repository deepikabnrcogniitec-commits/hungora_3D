import { Component, Suspense, lazy, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react'
import type { Shot } from '../three/components/CameraRig'
import { getQuality } from '../three/core/quality'
import { stageStore } from './stageStore'
import Mark from './Mark'
import Wordmark from '../components/Wordmark'

// Three.js and the scenes load after the page's words and poster, so text is readable straight away.
const SceneCanvas = lazy(() => import('../three/components/SceneCanvas'))

export type StageProps = {
  /** loads this page's scene */
  scene: ComponentType
  shots: Shot[]
  /** file name in /3d/posters: the first shot, rendered ahead of time */
  poster: string
  /** camera offset that the opening move starts from */
  opening?: [number, number, number]
  /** picture to use instead of the poster on devices that cannot run 3D */
  fallback?: string | null
}

/** If the 3D ever fails, the page keeps its still picture and everything else keeps working. */
class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** The fixed 3D background of a page: poster first, then the live scene, or the poster alone. */
export default function Stage({ scene: Scene, shots, poster, opening, fallback }: StageProps) {
  const capable = useMemo(() => getQuality().tier !== 'none', [])
  const [start, setStart] = useState(false)
  const [ready, setReady] = useState(false)
  const [off, setOff] = useState(!capable)
  const progress = stageStore.use((s) => s.progress)

  useEffect(() => {
    if (!capable) return
    // let the first paint and the opening's first frames through before the heavy work
    const id = window.setTimeout(() => setStart(true), 60)
    return () => window.clearTimeout(id)
  }, [capable])

  const still = off && fallback ? fallback : null
  return (
    <>
      <div className="stage" aria-hidden="true">
        {start && !off && (
          <div className="stage__live">
            <Guard onFail={() => setOff(true)}>
              <Suspense fallback={null}>
                <SceneCanvas shots={shots} opening={opening} onReady={() => setReady(true)} onLost={() => setOff(true)}>
                  <Scene />
                </SceneCanvas>
              </Suspense>
            </Guard>
          </div>
        )}
        <picture>
          {!still && <source media="(max-aspect-ratio: 17/20)" srcSet={`/3d/posters/${poster}-tall.webp`} />}
          <img className={`stage__poster ${ready && !off ? 'is-gone' : ''}`} src={still ?? `/3d/posters/${poster}.webp`} alt="" {...{ fetchpriority: 'high' }} />
        </picture>
      </div>
      {!off && (
        <div className={`stage__load ${ready ? 'is-done' : ''}`} role="progressbar" aria-label="Loading the 3D scene" aria-valuenow={Math.round(progress * 100)} aria-hidden={ready}>
          <i>
            <b style={{ transform: `scaleX(${ready ? 1 : 0.08 + progress * 0.86})` }} />
          </i>
          Setting the table
        </div>
      )}
    </>
  )
}

const SEEN = 'hungora.opened'

/** The animated logo, shown once per visit and never to people who prefer less motion. */
export function Opening() {
  const [show, setShow] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.location.hash || sessionStorage.getItem(SEEN)) return false
      sessionStorage.setItem(SEEN, '1')
      return true
    } catch {
      return false
    }
  })
  // the page must never stay covered, even if the browser drops the animation
  useEffect(() => {
    if (!show) return
    const id = window.setTimeout(() => setShow(false), 3200)
    return () => window.clearTimeout(id)
  }, [show])
  if (!show) return null
  return (
    <div className="opening" aria-hidden="true" onClick={() => setShow(false)} onAnimationEnd={(e) => e.target === e.currentTarget && setShow(false)}>
      <Mark />
      <Wordmark />
      <p>Discover Better. Dine Smarter.</p>
    </div>
  )
}
