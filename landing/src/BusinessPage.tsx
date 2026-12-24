import { lazy } from 'react'
import Page from './shell/Page'
import Business from './components/Business'
import AppDownload from './components/AppDownload'
import { barShots, downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const PartnerScene = lazy(() => import('./three/scenes/PartnerScene'))

const shots: Shot[] = [
  { at: '[data-shot="biz-top"]', pos: [1.02, 1.7, 6.3], look: [0.92, 1.12, 5.1], fov: 40, shift: 0.18, phone: { fov: 50, lift: 0.2 } },
  { at: '#why', pos: [0, 2.6, 5.8], look: [0, 0.9, 13], fov: 52 },
  { at: '[data-shot="panel-top"]', pos: [-5.4, 1.6, 5.4], look: [1.5, 1.1, 14.5], fov: 46, shift: 0.12 },
  { at: '[data-shot="tool-1"]', pos: [0.86, 1.52, 5.92], look: [0.9, 1.08, 5.3], fov: 36, shift: -0.18, phone: { fov: 48, lift: 0.18 } },
  { at: '[data-shot="tool-2"]', pos: [-1.2, 3.95, 7.2], look: [0, 0, 12], fov: 52, shift: 0.12 },
  ...barShots('tool', 4, true, 3),
  { at: '#how', pos: [-1.6, 1.4, 13.1], look: [-3.7, 0.8, 14.4], fov: 40, shift: -0.2 },
  { at: '#earnings', pos: [-1.9, 1.32, 15.7], look: [-2.25, 1.16, 16.62], fov: 27, shift: 0.22, phone: { fov: 36, lift: 0.22 } },
  { at: '[data-shot="reasons"]', pos: [5.6, 1.9, 8], look: [-3, 1, 13], fov: 52 },
  { at: '#faqs', pos: [0.1, 2.35, 11.2], look: [0, 0.75, 10.35], fov: 40, shift: -0.24 },
  { at: '#demo', pos: [1.9, 1.5, 6.9], look: [0.9, 1.05, 5.1], fov: 40, shift: 0.24 },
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
