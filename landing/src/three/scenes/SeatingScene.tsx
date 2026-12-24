import { Terrace } from '../environments/Terrace'
import { DiningHall } from '../environments/DiningHall'
import { KeyLight } from '../components/Lighting'
import { SeatingPlan } from '../components/SeatingPlan'

/** Booking: the room with its roof lifted off, set with the restaurant's own tables. */
export default function SeatingScene() {
  return (
    <>
      <Terrace furnished={false} canopy={false} />
      <DiningHall furnished={false} chef={false} open />
      <SeatingPlan />
      <KeyLight at={[2.5, 8.5, 12]} to={[0, 0, 8.5]} intensity={260} angle={0.95} reach={22} />
      <pointLight position={[0, 4, -0.5]} color="#ffc48c" intensity={16} distance={11} decay={1.6} />
    </>
  )
}
