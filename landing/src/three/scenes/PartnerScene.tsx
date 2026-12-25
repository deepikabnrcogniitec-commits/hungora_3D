import { World } from '../environments/World'
import { HostStand } from '../environments/HostStand'

/** For restaurants: the room seen from the host stand. */
export default function PartnerScene() {
  return (
    <World>
      <HostStand />
    </World>
  )
}
