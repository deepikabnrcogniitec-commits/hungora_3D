import { lazy } from 'react'
import Page from './shell/Page'
import PartnerWithUs from './components/PartnerWithUs'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const PartnerScene = lazy(() => import('./three/scenes/PartnerScene'))

const shots: Shot[] = [
  { at: '[data-shot="partner-top"]', pos: [3.1, 1.75, 7.7], look: [-1.2, 0.95, 12.2], fov: 48, shift: 0.14, phone: { fov: 58, lift: 0.16 } },
  downloadShot,
]

export default function PartnerPage() {
  return (
    <Page stage={{ scene: PartnerScene, shots, poster: 'grow-with-hungora', opening: [0.8, 0.5, -1] }}>
      <PartnerWithUs />
      <AppDownload />
    </Page>
  )
}
