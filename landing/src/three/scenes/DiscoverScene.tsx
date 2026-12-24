import { World } from '../environments/World'
import { CityPins } from '../components/CityPins'
import { FeatureWall } from '../components/FeatureWall'
import { resultStore } from '../pictureStore'

/** Restaurant search: a pin over the city for each result, then its photo on the dining hall wall. */
export default function DiscoverScene() {
  return (
    <World>
      <CityPins />
      <pointLight position={[-0.2, 1.8, -2.7]} color="#ffc68e" intensity={2.4} distance={4.5} decay={1.7} />
      <FeatureWall store={resultStore} position={[-7.7, 1.85, 10.2]} turn={Math.PI / 2} />
    </World>
  )
}
