import { lazy } from 'react'
import Page from './shell/Page'
import ServiceModes from './components/ServiceModes'
import Features from './components/Features'
import AppDownload from './components/AppDownload'
import { BAR, barShots, downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const FeaturesScene = lazy(() => import('./three/scenes/FeaturesScene'))

const shots: Shot[] = [
  { at: '[data-shot="ways-top"]', pos: [-2.6, 1.6, 5.6], look: [2.4, 1.2, 15], fov: 48, shift: 0.1 },
  { at: '[data-shot="dine"]', pos: [2.3, 1.25, 0.3], look: [0.6, 0.85, -1.5], fov: 34, shift: -0.2 },
  // the takeaway bag is the last object on the bar
  { at: '[data-shot="take"]', pos: [BAR.x(6, 7) + 0.4, 1.42, 15.35], look: [BAR.x(6, 7), 1.24, BAR.z], fov: 34, shift: 0.2, phone: { fov: 42, lift: 0.2 } },
  { at: '[data-shot="features-top"]', pos: [4.6, 1.6, 13.6], look: [-0.5, 1.25, 17], fov: 44, shift: -0.12 },
  ...barShots('feature', 7).slice(0, 6),
  downloadShot,
]

export default function FeaturesPage() {
  return (
    <Page stage={{ scene: FeaturesScene, shots, poster: 'platform-features', opening: [0, 0.6, -1.2] }}>
      <ServiceModes />
      <Features />
      <AppDownload />
    </Page>
  )
}
