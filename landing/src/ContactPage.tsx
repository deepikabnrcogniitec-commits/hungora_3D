import { lazy } from 'react'
import Page from './shell/Page'
import Contact from './components/Contact'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const ContactScene = lazy(() => import('./three/scenes/ContactScene'))

const shots: Shot[] = [
  { at: '[data-shot="contact-top"]', pos: [1.9, 1.45, 0.05], look: [0.45, 0.85, -1.75], fov: 42, shift: 0.18, phone: { fov: 54, lift: 0.18 } },
  downloadShot,
]

export default function ContactPage() {
  return (
    <Page stage={{ scene: ContactScene, shots, poster: 'contact', opening: [0.8, 0.5, 1.2] }}>
      <Contact />
      <AppDownload />
    </Page>
  )
}
