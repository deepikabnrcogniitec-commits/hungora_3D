import { Batch, type At } from '../components/Batch'
import { Rice } from '../components/Organic'
import { biryaniPot, curryBowl, dosaPlate, filterCoffee, idliPlate } from '../models/food'
import { tumbler, votive } from '../models/tableware'
import { TABLE_Y } from './layout'

/** A South Indian spread for a large round table, centred on `at`. */
export function Feast({ at: [x, z], scale = 1 }: { at: [number, number]; scale?: number }) {
  const y = TABLE_Y + 0.001
  const on = (dx: number, dz: number, turn = 0, s = 1): At[] => [[dx, 0, dz, turn, s]]
  return (
    <group position={[x, y, z]} scale={scale}>
      <Batch parts={biryaniPot()} at={on(0, -0.1)} />
      <Rice at={[0, 0.098, -0.1]} radius={0.107} height={0.024} count={2600} spice={1} />
      <Batch parts={idliPlate()} at={on(-0.36, 0.17, 0.35, 1.15)} />
      <Batch parts={dosaPlate()} at={on(0.35, 0.2, -0.3, 1.1)} />
      <Batch parts={curryBowl()} at={[[-0.27, 0, -0.28], [0.29, 0, -0.27, 1.4], [0.02, 0, -0.42, 2.2, 0.9]]} />
      <Batch parts={filterCoffee()} at={[[-0.06, 0, 0.24, 0.4], [0.08, 0, 0.31, 1.9]]} />
      <Batch parts={tumbler()} at={[[-0.55, 0, -0.14], [0.56, 0, -0.1], [-0.08, 0, 0.5]]} />
      <Batch parts={votive()} at={[[0.17, 0, 0.07, 0, 0.8], [-0.17, 0, 0.06, 0, 0.8]]} />
    </group>
  )
}
