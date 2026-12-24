import { World } from '../environments/World'
import { Prop } from '../components/Props'

/** Contact: the terrace at dusk, with a pin on the Chennai skyline. */
export default function ContactScene() {
  return (
    <World>
      <Prop name="pin" at={[-0.5, 1.073, -3.88, 0.2, 3.2]} />
      <pointLight position={[-0.1, 1.8, -2.8]} color="#ffc68e" intensity={2.2} distance={3} decay={1.8} />
    </World>
  )
}
