import { lazy, useEffect, useMemo, useState } from 'react'
import Page from './shell/Page'
import Place from './components/Place'
import { getRestaurant, photo, type Restaurant } from './api/restaurants'
import type { Shot } from './three/components/CameraRig'
import { downloadShot } from './three/shots'
import './components/pages.css'

const PlaceScene = lazy(() => import('./three/scenes/PlaceScene'))

const wall: Shot = { at: '#place', pos: [-3.3, 1.7, 9.9], look: [-8, 1.8, 10.2], fov: 42, shift: 0.22, phone: { fov: 52, lift: 0.25 } }
// a restaurant without photos opens on the terrace instead of an empty wall
const terrace: Shot = { at: '#place', pos: [-1.5, 1.6, 1.6], look: [0.6, 1, -2.4], fov: 42, shift: 0.16 }
const rest: Shot[] = [
  { at: '#visit', pos: [5.2, 1.6, 15], look: [-1.5, 1, 9], fov: 46, shift: -0.14 },
  { at: '#menu', pos: [0.42, 1.24, 11.05], look: [0.04, 0.9, 10.05], fov: 40, shift: 0.24, phone: { fov: 48, lift: 0.27 } },
  { at: '#menu', f: 1, pos: [0.3, 1.2, 11], look: [0.04, 0.9, 10.05], fov: 40, shift: 0.24, phone: { fov: 48, lift: 0.27 } },
  { at: '#reviews', pos: [-1.6, 1.4, 13.1], look: [-3.7, 0.8, 14.4], fov: 40, shift: -0.2 },
  { ...downloadShot, at: '#reserve' },
]

export default function RestaurantPage() {
  const key = useMemo(() => new URLSearchParams(window.location.search).get('r') ?? '', [])
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [error, setError] = useState(key ? '' : 'Choose a restaurant to see its page.')

  useEffect(() => {
    if (!key) return
    const ctrl = new AbortController()
    getRestaurant(key, ctrl.signal)
      .then(setRestaurant)
      .catch((e) => e.name !== 'AbortError' && setError(e.status === 404 ? 'We could not find that restaurant. It may have left Hungora.' : e.message))
    return () => ctrl.abort()
  }, [key])

  const bare = restaurant ? !photo(restaurant) : false
  const shots = useMemo(() => [bare ? terrace : wall, ...rest], [bare])
  return (
    <Page stage={{ scene: PlaceScene, shots, poster: 'restaurant', opening: [0.7, 0.2, 0.5] }}>
      <Place restaurant={restaurant} error={error} />
    </Page>
  )
}
