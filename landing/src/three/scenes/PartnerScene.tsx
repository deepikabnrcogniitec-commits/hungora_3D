import { World } from '../environments/World'
import { HostStand } from '../environments/HostStand'
import { BarStills } from '../environments/BarStills'

/** For restaurants: the room seen from behind the host stand. */
export default function PartnerScene() {
  return (
    <World>
      <HostStand />
      <BarStills items={['menu', 'offer', 'stars', 'bill']} />
    </World>
  )
}
