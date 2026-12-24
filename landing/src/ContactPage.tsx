import { lazy } from 'react'
import Page from './shell/Page'
import Contact from './components/Contact'
import AppDownload from './components/AppDownload'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'

const ContactScene = lazy(() => import('./three/scenes/ContactScene'))

const shots: Shot[] = [
  { at: '[data-shot="contact-top"]', pos: [-1.35, 1.5, -1.7], look: [-0.45, 1.4, -3.88], fov: 40, shift: 0.16, phone: { fov: 54, lift: 0.18 } },
  { at: '[data-shot="contact-ways"]', pos: [-6.6, 1.5, 2.6], look: [-3.4, 0.9, -2.4], fov: 40, shift: -0.18 },
  { at: '[data-shot="contact-office"]', pos: [3.4, 1.9, 3], look: [-1, 1.1, -4], fov: 48 },
  downloadShot,
]

export default function ContactPage() {
  return (
    <Page stage={{ scene: ContactScene, shots, poster: 'contact', opening: [-0.8, 0.3, 1.4] }}>
      <Contact />
      <AppDownload />
    </Page>
  )
}
