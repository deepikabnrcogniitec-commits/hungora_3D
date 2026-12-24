import { lazy } from 'react'
import Page from './shell/Page'
import Discover from './components/Discover'
import type { Shot } from './three/components/CameraRig'
import './components/pages.css'

const DiscoverScene = lazy(() => import('./three/scenes/DiscoverScene'))

const shots: Shot[] = [
  { at: '#find', pos: [0.7, 1.62, -0.2], look: [1.4, 1.42, -3.9], fov: 46, shift: 0.28, phone: { pos: [1.4, 1.6, 0.3], look: [1.5, 1.35, -3.9], fov: 62, lift: 0.24 } },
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
