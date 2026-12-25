import { useMemo } from 'react'
import { Batch, type At } from '../components/Batch'
import { Rice } from '../components/Organic'
import { Dishes, Reveal, Steam, type Served as Plate } from '../components/Dishes'
import { biryaniPot, cloche, curryBowl, filterCoffee } from '../models/food'
import { tumbler, votive, wineGlass } from '../models/tableware'
import type { DishName } from '../../content/dishes'
import { getQuality } from '../core/quality'
import { TABLE_Y, hallTables, settings, terraceTables } from './layout'

const on = (...at: At[]) => at

/** The chef's table, covered edge to edge: biryani in the middle, the rest of the menu around it. */
export function Feast({ at: [x, z], scale = 1 }: { at: [number, number]; scale?: number }) {
  const food = useMemo<Plate[]>(
    () => [
      ['meals', 0.04, 0, 0.6, 0.06, 1.18],
      ['dosa', -0.53, 0, 0.36, -0.6, 1.12],
      ['thali', 0.53, 0, 0.36, 0.5, 1.22],
      ['paniyaram', -0.74, 0, -0.1, 0.4, 1.15],
      ['steak', 0.7, 0, -0.08, 1.35, 1.05],
      ['podi', -0.52, 0, -0.45, 2.4, 1.2],
      ['paneer', 0.33, 0, -0.33, 0.3, 1.25],
      ['curdrice', -0.17, 0, -0.55, 3.4, 1.15],
      ['grill', 0.63, 0, -0.49, 2.6, 1.05],
      ['idli', 0.2, 0, -0.73, 3.2, 1.1],
    ],
    [],
  )
  return (
    <group position={[x, TABLE_Y + 0.001, z]} scale={scale}>
      <Dishes items={food} serve />
      <Reveal>
        <Batch parts={cloche()} at={on([-0.06, 0.122, -0.05, 0, 1.12])} />
      </Reveal>
      <Batch parts={biryaniPot()} at={on([-0.06, 0, -0.05, 0.4, 1.3])} />
      <Rice at={[-0.06, 0.128, -0.05]} radius={0.139} height={0.032} count={3600} spice={1} />
      <Batch parts={curryBowl()} at={on([-0.34, 0, -0.06, 0, 0.95], [0.21, 0, 0.09, 1.4, 0.95], [-0.34, 0, 0.78, 2, 0.9])} />
      <Batch parts={filterCoffee()} at={on([0.33, 0, 0.67, 0.4], [-0.68, 0, 0.55, 1.9], [0.86, 0, 0.18, 2.4])} />
      <Batch parts={tumbler()} at={on([-0.88, 0, 0.2], [0.22, 0, 0.83], [-0.76, 0, -0.42], [0.42, 0, -0.76])} />
      <Batch parts={wineGlass()} at={on([-0.3, 0, -0.83], [0.85, 0, -0.33])} />
      <Batch parts={votive()} at={on([-0.23, 0, 0.17, 0, 0.7], [0.1, 0, -0.28, 0, 0.6], [-0.27, 0, -0.27, 0, 0.6])} />
      <Steam at={on([-0.06, 0.13, -0.05, 0, 1.35], [0.33, 0.05, -0.38], [0.67, 0.04, -0.1, 0, 0.9], [0.47, 0.03, 0.34, 0, 0.8])} />
    </group>
  )
}

const menu: DishName[] = ['idli', 'thali', 'grill', 'podi', 'paneer', 'paniyaram', 'curdrice']

/** Guests have been served: a plate of food at every place on the terrace and in the hall. */
export function Served() {
  const food = useMemo<Plate[]>(() => {
    const places = [
      ...terraceTables.flatMap((t) => settings(t, 4, 0.27, Math.PI / 4)),
      ...hallTables.flatMap((t) => settings(t, 4, 0.37, Math.PI / 4)),
    ]
    const keep = getQuality().tier === 'low' ? 24 : places.length
    return places.slice(0, keep).map(([x, y, z, turn], i) => [menu[(i * 3 + Math.floor(i / 4)) % menu.length], x, y + 0.017, z, turn, 0.86])
  }, [])
  return <Dishes items={food} />
}
