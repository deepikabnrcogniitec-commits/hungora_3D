import { lazy } from 'react'
import Page from './shell/Page'
import MyBookings from './components/MyBookings'
import type { Shot } from './three/components/CameraRig'
import './components/pages.css'

const JourneyScene = lazy(() => import('./three/scenes/JourneyScene'))

// the reserved table, with its hourglass
const reserved = { pos: [3.4, 1.12, 7.95], look: [3.62, 0.86, 6.95], fov: 34, shift: 0.24, phone: { fov: 46, lift: 0.27 } } satisfies Omit<Shot, 'at'>
const shots: Shot[] = [
  { at: '#bookings', ...reserved },
  { at: '#bookings', f: 1, ...reserved, pos: [3.2, 1.2, 8] },
]

export default function BookingsPage() {
  return (
    <Page stage={{ scene: JourneyScene, shots, poster: 'bookings' }}>
      <MyBookings />
    </Page>
  )
}
