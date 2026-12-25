import { lazy } from 'react'
import Page from './shell/Page'
import Hero from './components/Hero'
import About from './components/About'
import RestaurantShowcase from './components/RestaurantShowcase'
import Featured from './components/Featured'
import Testimonials from './components/Testimonials'
import Faq from './components/Faq'
import AppDownload from './components/AppDownload'
import { useHeroBanner } from './hooks/useHeroBanner'
import { downloadShot } from './three/shots'
import type { Shot } from './three/components/CameraRig'
import './components/home.css'

const HomeScene = lazy(() => import('./three/scenes/HomeScene'))

const shots: Shot[] = [
  { at: '#top', pos: [0.5, 1.72, 8.75], look: [-0.12, 1.06, 11.1], fov: 46, shift: 0.19, phone: { pos: [0.05, 2.15, 9.05], look: [0, 0.76, 10.6], fov: 54, lift: 0.22 } },
  { at: '#restaurants', pos: [0, 1.72, 14.15], look: [0, 1.68, 10.4], fov: 40, shift: 0.26, phone: { fov: 50, lift: 0.22 } },
  { at: '#featured', pos: [-3.6, 1.75, 10.2], look: [-8, 1.75, 10.2], fov: 42, shift: -0.22 },
  downloadShot,
]

export default function App() {
  // Shown on devices that cannot run the 3D scene: the picture set in Admin, Settings, Landing Page Image.
  const banner = useHeroBanner()
  return (
    <Page onHome stage={{ scene: HomeScene, shots, poster: 'home', opening: [0.3, 0.9, -2.2], fallback: banner }}>
      <Hero />
      <About />
      <RestaurantShowcase />
      <Featured />
      <Testimonials />
      <Faq />
      <AppDownload />
    </Page>
  )
}
