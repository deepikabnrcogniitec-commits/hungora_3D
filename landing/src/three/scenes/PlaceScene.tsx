import { World } from '../environments/World'
import { TABLE_Y } from '../environments/layout'
import { FeatureWall } from '../components/FeatureWall'
import { dishStore, placeStore } from '../pictureStore'

/** One restaurant: its photos on the wall, and the dish being read about on the chef's table. */
export default function PlaceScene() {
  return (
    <World>
      <FeatureWall store={placeStore} position={[-7.7, 1.85, 10.2]} turn={Math.PI / 2} />
      <FeatureWall store={dishStore} position={[0.05, TABLE_Y + 0.235, 9.98]} turn={0.12} tilt={-0.16} w={0.62} h={0.43} />
    </World>
  )
}
