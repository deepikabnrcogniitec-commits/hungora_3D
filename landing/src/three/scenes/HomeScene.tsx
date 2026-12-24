import { World } from '../environments/World'
import { CHEF } from '../environments/layout'
import { FeatureWall } from '../components/FeatureWall'
import { featuredStore } from '../featuredStore'
import { CuisineGallery } from '../components/CuisineGallery'

/** Home: from the rooftop table, through the glass front, to the chef's table and the app. */
export default function HomeScene() {
  return (
    <World>
      <FeatureWall store={featuredStore} position={[-7.7, 1.85, 10.2]} turn={Math.PI / 2} />
      <CuisineGallery centre={[CHEF[0], 1.75, CHEF[1]]} />
    </World>
  )
}
