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
  { at: '#top', pos: [-1.5, 1.62, 1.5], look: [0.5, 1.15, -3], fov: 42, shift: 0.1, phone: { pos: [0.4, 1.75, 1.9], look: [0.5, 1.1, -2.5], fov: 50 } },
  { at: '#about', pos: [3.6, 1.35, 1.3], look: [0.6, 0.8, -1.5], fov: 34, shift: -0.2 },
  { at: '[data-shot="promise"]', pos: [0, 1.65, 4.6], look: [0, 1.25, 12], fov: 52, shift: 0.12 },
  { at: '[data-shot="diners"]', pos: [-1.9, 1.35, 7.9], look: [-3.7, 0.85, 6.6], fov: 34, shift: -0.2 },
  { at: '[data-shot="partners"]', pos: [-3.4, 1.62, 13.6], look: [1.4, 1.35, 17.4], fov: 42, shift: 0.1 },
  { at: '[data-shot="values"]', pos: [0, 2.9, 5.6], look: [0, 0.9, 12.4], fov: 52 },
  { at: '#vision', pos: [1.5, 1.2, 12.9], look: [0, 2, 9.6], fov: 40, shift: -0.2 },
  { at: '#restaurants', pos: [0, 1.72, 14.15], look: [0, 1.68, 10.4], fov: 38, shift: 0.22, phone: { fov: 50, lift: 0.22 } },
  { at: '#featured', pos: [-3.6, 1.75, 10.2], look: [-8, 1.75, 10.2], fov: 42, shift: -0.22 },
  { at: '[data-shot="testimonials"]', pos: [1.15, 1.25, 11.7], look: [0, 0.78, 10.35], fov: 34, shift: 0.17 },
  { at: '#faq', pos: [0.1, 2.35, 11.2], look: [0, 0.75, 10.35], fov: 40, shift: -0.24 },
  downloadShot,
]

export default function App() {
  // Shown on devices that cannot run the 3D scene: the picture set in Admin, Settings, Landing Page Image.
  const banner = useHeroBanner()
  return (
    <Page onHome stage={{ scene: HomeScene, shots, poster: 'home', opening: [-2.6, 1.5, 2.2], fallback: banner }}>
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
