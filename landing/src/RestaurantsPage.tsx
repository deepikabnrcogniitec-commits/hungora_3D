import { lazy } from 'react'
import Page from './shell/Page'
import Discover from './components/Discover'
import type { Shot } from './three/components/CameraRig'
import './components/pages.css'

const DiscoverScene = lazy(() => import('./three/scenes/DiscoverScene'))

const shots: Shot[] = [
  { at: '#find', pos: [-0.15, 1.5, -0.35], look: [0.75, 1.02, -2.6], fov: 50, shift: 0.18, phone: { pos: [0.5, 1.62, 0], look: [0.75, 0.95, -2.4], fov: 58, lift: 0.22 } },
  { at: '#results', pos: [-3.6, 1.75, 10.2], look: [-8, 1.75, 10.2], fov: 42, shift: 0.24, phone: { fov: 50, lift: 0.26 } },
  { at: '#results', f: 1, pos: [-3.9, 1.6, 9.5], look: [-8, 1.8, 10.35], fov: 42, shift: 0.24, phone: { fov: 50, lift: 0.26 } },
]

export default function RestaurantsPage() {
  return (
    <Page stage={{ scene: DiscoverScene, shots, poster: 'restaurants', opening: [-0.6, 0.4, 1.4] }}>
      <Discover />
    </Page>
  )
}
