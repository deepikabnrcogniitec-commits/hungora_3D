import { Terrace } from '../environments/Terrace'
import { DiningHall } from '../environments/DiningHall'
import { Feast } from '../environments/Feast'
import { CHEF, TABLE_Y } from '../environments/layout'
import { KeyLight } from '../components/Lighting'
import { PhoneModel } from '../components/PhoneModel'
import { CuisineGallery } from '../components/CuisineGallery'

/** Home: from the rooftop table, through the glass front, to the chef's table and the app. */
export default function HomeScene() {
  return (
    <>
      <Terrace />
      <DiningHall />
      <Feast at={CHEF} />
      <CuisineGallery centre={[CHEF[0], 1.75, CHEF[1]]} />
      <group position={[-3.62, TABLE_Y + 0.086, 6.95]} rotation={[-0.16, 0.42, 0]}>
        <PhoneModel />
      </group>
      <KeyLight at={[2.3, 3.1, 0.7]} to={[0.6, 0.7, -1.5]} intensity={34} angle={0.6} reach={8} />
      <KeyLight at={[0.9, 3.7, 11.6]} to={[0, 0.75, 10.4]} intensity={42} angle={0.6} reach={7} />
    </>
  )
}
