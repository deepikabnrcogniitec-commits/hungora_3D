import { lazy } from 'react'
import Page from './shell/Page'
import PartnerWithUs from './components/PartnerWithUs'
import AppDownload from './components/AppDownload'
import { barShots, downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const PartnerScene = lazy(() => import('./three/scenes/PartnerScene'))

const shots: Shot[] = [
  { at: '[data-shot="partner-top"]', pos: [4.6, 1.75, 16], look: [-2.2, 0.95, 8], fov: 48, shift: 0.1 },
  { at: '[data-shot="partner-steps"]', pos: [-0.9, 1.7, 7.6], look: [0.9, 1.05, 5.2], fov: 40, shift: -0.2 },
  { at: '[data-shot="tool-1"]', pos: [0.98, 1.52, 5.92], look: [0.95, 1.08, 5.3], fov: 36, shift: 0.18, phone: { fov: 48, lift: 0.18 } },
  { at: '[data-shot="tool-2"]', pos: [1.2, 3.95, 7.2], look: [0, 0, 12], fov: 52, shift: -0.12 },
  ...barShots('tool', 4, false, 3),
  downloadShot,
]

export default function PartnerPage() {
  return (
    <Page stage={{ scene: PartnerScene, shots, poster: 'grow-with-hungora', opening: [0.8, 0.5, 0.6] }}>
      <PartnerWithUs />
      <AppDownload />
    </Page>
  )
}
