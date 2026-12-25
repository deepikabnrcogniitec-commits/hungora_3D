import { lazy } from 'react'
import Page from './shell/Page'
import ServiceModes from './components/ServiceModes'
import Features from './components/Features'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const TableScene = lazy(() => import('./three/scenes/TableScene'))

const shots: Shot[] = [
  { at: '[data-shot="ways-top"]', pos: [-1.35, 1.32, 11.75], look: [0.05, 0.8, 10.35], fov: 40, shift: 0.2, phone: { fov: 54, lift: 0.18 } },
  downloadShot,
]

export default function FeaturesPage() {
  return (
    <Page stage={{ scene: TableScene, shots, poster: 'platform-features', opening: [-0.6, 0.6, 0.9] }}>
      <ServiceModes />
      <Features />
      <AppDownload />
    </Page>
  )
}
