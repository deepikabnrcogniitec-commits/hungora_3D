import { lazy } from 'react'
import Page from './shell/Page'
import HowItWorks from './components/HowItWorks'
import MenuGallery from './components/MenuGallery'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const TableScene = lazy(() => import('./three/scenes/TableScene'))

const shots: Shot[] = [
  { at: '[data-shot="how-top"]', pos: [-0.35, 2.2, 11.75], look: [-0.05, 0.75, 10.45], fov: 44, shift: 0.2, phone: { pos: [0, 2.7, 11.6], look: [0, 0.75, 10.5], fov: 48, lift: 0.2 } },
  downloadShot,
]

export default function HowItWorksPage() {
  return (
    <Page stage={{ scene: TableScene, shots, poster: 'how-it-works', opening: [0, 0.9, 0.5] }}>
      <HowItWorks />
      <MenuGallery />
      <AppDownload />
    </Page>
  )
}
