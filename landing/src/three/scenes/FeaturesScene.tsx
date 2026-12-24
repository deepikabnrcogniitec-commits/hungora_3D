import { World } from '../environments/World'
import { BarStills } from '../environments/BarStills'

/** Platform features: each one is an object on the bar. */
export default function FeaturesScene() {
  return (
    <World>
      <BarStills items={['hourglass', 'offer', 'split', 'wallet', 'bell', 'padlock', 'bag']} />
    </World>
  )
}
