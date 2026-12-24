import { World } from '../environments/World'
import { TABLE_Y } from '../environments/layout'
import { Prop } from '../components/Props'
import type { At } from '../components/Batch'

const Y = TABLE_Y + 0.002
// Pins stand on the terrace rail, as if marking places in the city behind them.
const pins: At[] = [[-1.55, 1.073, -3.88, 0.3, 1.5], [-0.95, 1.073, -3.88, -0.2, 2.1], [-0.2, 1.073, -3.88, 0.1, 1.35], [0.55, 1.073, -3.88, 0.4, 1.7]]

/** How it works: one evening, from choosing a place in the city to paying the bill. */
export default function JourneyScene() {
  return (
    <World>
      {pins.map((at, i) => (
        <Prop key={i} name="pin" at={at} />
      ))}
      <Prop name="phone" at={[0.62, Y, -1.12, 0.25]} />
      <Prop name="hourglass" at={[3.48, Y, 6.95, 0, 1.05]} />
      <Prop name="reserved" at={[3.72, Y, 7.02, 0.12, 1.05]} />
      <Prop name="split" at={[-3.72, Y, 14.02, Math.PI + 0.3, 1]} />
      <Prop name="coins" at={[0.4, 1.096, 16.6, Math.PI, 1.5]} />
      <pointLight position={[0.4, 1.8, 15.8]} color="#ffd2a0" intensity={3} distance={4} decay={1.6} />
      <pointLight position={[-0.4, 1.7, -2.9]} color="#ffc68e" intensity={1.6} distance={2.6} decay={1.8} />
    </World>
  )
}
