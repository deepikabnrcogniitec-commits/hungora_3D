import { lazy } from 'react'
import Page from './shell/Page'
import Business from './components/Business'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const PartnerScene = lazy(() => import('./three/scenes/PartnerScene'))

const shots: Shot[] = [
  { at: '[data-shot="biz-top"]', pos: [1.02, 1.7, 6.3], look: [0.92, 1.12, 5.1], fov: 40, shift: 0.18, phone: { fov: 50, lift: 0.2 } },
  { at: '#demo', pos: [0.1, 2.3, 11.3], look: [0, 0.75, 10.4], fov: 42, shift: 0.24 },
  downloadShot,
]

export default function BusinessPage() {
  return (
    <Page stage={{ scene: PartnerScene, shots, poster: 'business', opening: [0.5, 0.35, 0.8] }}>
      <Business />
      <AppDownload />
    </Page>
  )
}
