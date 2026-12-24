import { Model } from '../components/Batch'
import { Logo } from '../components/Logo'
import { Prop } from '../components/Props'
import { Tablet } from '../components/Tablet'
import { hostStand } from '../models/objects'

/** The host stand just inside the entrance, with the owner panel open on it and the city beyond. */
export function HostStand() {
  return (
    <group position={[0.9, 0, 5.35]}>
      <group rotation-y={Math.PI}>
        <Model parts={hostStand()} />
      </group>
      {/* the top slopes down towards the host */}
      <group position={[0, 1.069, -0.01]} rotation-x={-0.1}>
        <Tablet />
      </group>
      <Logo size={0.34} position={[0, 0.62, -0.26]} turn={Math.PI} />
      <Prop name="bell" at={[0.28, 1.075, -0.12, 0, 0.8]} />
      <pointLight position={[0.3, 1.9, 0.7]} color="#ffcf9a" intensity={2.4} distance={3.2} decay={1.8} />
    </group>
  )
}
