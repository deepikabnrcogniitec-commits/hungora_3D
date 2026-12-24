import { lazy } from 'react'
import Page from './shell/Page'
import HowItWorks from './components/HowItWorks'
import MenuGallery from './components/MenuGallery'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const JourneyScene = lazy(() => import('./three/scenes/JourneyScene'))

const shots: Shot[] = [
  { at: '[data-shot="how-top"]', pos: [-4.6, 1.8, 3.2], look: [0.4, 1, -2.6], fov: 44, shift: 0.1 },
  { at: '[data-shot="how-1"]', pos: [-0.5, 1.42, -2.3], look: [-0.5, 1.32, -3.88], fov: 40, shift: -0.2, phone: { fov: 52, lift: 0.18 } },
  { at: '[data-shot="how-2"]', pos: [0.86, 1.06, -0.45], look: [0.62, 0.85, -1.12], fov: 28, shift: 0.2, phone: { fov: 36, lift: 0.2 } },
  { at: '[data-shot="how-3"]', pos: [3.4, 1.04, 7.75], look: [3.6, 0.86, 6.95], fov: 30, shift: -0.2, phone: { fov: 42, lift: 0.2 } },
  { at: '[data-shot="how-4"]', pos: [0.75, 1.22, 11.4], look: [0, 0.78, 10.4], fov: 32, shift: 0.15 },
  { at: '[data-shot="how-5"]', pos: [-3.5, 1.16, 13.35], look: [-3.8, 0.77, 14.05], fov: 34, shift: -0.24, phone: { fov: 42, lift: 0.2 } },
  { at: '[data-shot="how-6"]', pos: [0.62, 1.32, 15.7], look: [0.4, 1.17, 16.6], fov: 26, shift: 0.2, phone: { fov: 36, lift: 0.2 } },
  { at: '#menu', pos: [0, 1.9, 9.2], look: [0, 1.5, 18], fov: 50 },
  downloadShot,
]

export default function HowItWorksPage() {
  return (
    <Page stage={{ scene: JourneyScene, shots, poster: 'how-it-works', opening: [-0.6, 0.5, 0.8] }}>
      <HowItWorks />
      <MenuGallery />
      <AppDownload />
    </Page>
  )
}
