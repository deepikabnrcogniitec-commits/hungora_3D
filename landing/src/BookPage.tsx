import { lazy, useEffect, useMemo, useState } from 'react'
import Page from './shell/Page'
import Reserve from './components/Reserve'
import { getRestaurant, type Restaurant } from './api/restaurants'
import { layoutTables, seatingStore } from './three/seating'
import type { Shot } from './three/components/CameraRig'
import './components/pages.css'

const SeatingScene = lazy(() => import('./three/scenes/SeatingScene'))

export default function BookPage() {
  const key = useMemo(() => new URLSearchParams(window.location.search).get('r') ?? '', [])
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [error, setError] = useState(key ? '' : 'Choose a restaurant first, then pick your table.')
  const tables = seatingStore.use((s) => s.tables)
  const selected = seatingStore.use((s) => s.selected)

  useEffect(() => {
    if (!key) return
    const ctrl = new AbortController()
    getRestaurant(key, ctrl.signal)
      .then(setRestaurant)
      .catch((e) => e.name !== 'AbortError' && setError(e.status === 404 ? 'We could not find that restaurant. It may have left Hungora.' : e.message))
    return () => ctrl.abort()
  }, [key])

  // the last stop is the guest's own table
  const shots = useMemo<Shot[]>(() => {
    const t = layoutTables(tables).find((p) => p.table._id === selected)
    const [x, z] = t ? [t.x, t.z] : [0, 9.5]
    const side = x > 2 ? -1 : 1
    return [
      { at: '#when', pos: [-3.4, 2.1, 4.9], look: [1.4, 0.7, 11.5], fov: 48, shift: 0.14 },
      { at: '#table', pos: [0, 11, 22.4], look: [0, 0, 7.4], fov: 47, shift: -0.2, phone: { pos: [0, 14, 22], look: [0, 0, 7], fov: 72, lift: 0.25 } },
      { at: '#confirm', pos: [x + side * 1.5, 1.75, z + 2.1], look: [x, 0.8, z], fov: 42, shift: 0.24, phone: { fov: 54, lift: 0.26 } },
    ]
  }, [tables, selected])

  return (
    <Page tabs={!restaurant} stage={{ scene: SeatingScene, shots, poster: 'book', opening: [-0.8, 0.5, -0.8] }}>
      <Reserve restaurant={restaurant} error={error} />
    </Page>
  )
}
