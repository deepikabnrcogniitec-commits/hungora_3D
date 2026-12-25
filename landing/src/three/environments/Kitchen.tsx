import { useMemo } from 'react'
import * as THREE from 'three'
import { Batch, type At } from '../components/Batch'
import { Dishes, Steam, type Served } from '../components/Dishes'
import { Logo } from '../components/Logo'
import { getQuality } from '../core/quality'
import { mat } from '../core/materials'
import { Builder, box, cyl, lathe, model } from '../core/geometry'
import { cloche } from '../models/food'
import { plate } from '../models/tableware'
import { pendant } from '../models/decor'
import { HALL } from './layout'

const { back: B, height: H } = HALL
/** Height of the pass, the marble counter where finished plates wait to be carried out. */
const PASS = 1.096
const WALL = B - 0.02

/** The wood-fired oven: a copper dome with a fire burning in its mouth, facing the room (−z). */
const oven = model(() => {
  const b = new Builder()
  b.add('slate', box(1.9, 0.98, 1), { p: [0, 0.49, 0] })
  b.add('barmarble', box(2, 0.06, 1.08), { p: [0, 1.01, 0] })
  b.add('copper', lathe([[0.9, 0], [0.9, 0.18], [0.86, 0.42], [0.74, 0.68], [0.55, 0.88], [0.3, 1], [0.13, 1.04], [0.13, 1.1]], 56), { p: [0, 1.04, 0.05], s: [1, 1, 0.55] })
  b.add('copper', cyl(0.12, 0.12, H - 2.1, 24), { p: [0, 2.1 + (H - 2.1) / 2, 0.05] })
  for (const y of [2.16, 3.1]) b.add('brass', new THREE.TorusGeometry(0.125, 0.014, 8, 32), { p: [0, y, 0.05], r: [Math.PI / 2, 0, 0] })
  b.add('brass', new THREE.TorusGeometry(0.4, 0.045, 12, 40, Math.PI), { p: [0, 1.07, -0.46] })
  b.add('black', new THREE.CylinderGeometry(0.39, 0.39, 0.2, 40, 1, true, -Math.PI / 2, Math.PI), { p: [0, 1.07, -0.38], r: [-Math.PI / 2, 0, 0] })
  b.add('fire', new THREE.CircleGeometry(0.39, 40, 0, Math.PI), { p: [0, 1.06, -0.43], r: [0, Math.PI, 0] })
  for (let i = 0; i < 5; i++) b.add('walnut', cyl(0.035, 0.04, 0.42, 9), { p: [-0.17 + i * 0.085, 1.09 + (i % 2) * 0.055, -0.44], r: [Math.PI / 2, 0, 0.12 * (i - 2)] })
  // split logs stacked in the base
  b.add('black', box(1.3, 0.5, 0.02), { p: [0, 0.5, -0.5] })
  for (let i = 0; i < 24; i++) b.add('tablewood', cyl(0.055, 0.06, 0.08, 10), { p: [-0.57 + (i % 12) * 0.103, 0.32 + Math.floor(i / 12) * 0.11, -0.52], r: [Math.PI / 2, 0, i] })
  return b.build()
})

/** The range: burners and pans under a copper hood. */
const range = model(() => {
  const b = new Builder()
  b.add('black', box(3, 0.9, 0.66), { p: [0, 0.45, 0] })
  b.add('steel', box(3.04, 0.05, 0.7), { p: [0, 0.925, 0] })
  b.add('brass', cyl(0.014, 0.014, 2.9, 12), { p: [0, 0.8, -0.4], r: [0, 0, Math.PI / 2] })
  const hood = new THREE.Shape()
  hood.moveTo(-1.6, 0).lineTo(1.6, 0).lineTo(1.6, 0.14).lineTo(0.5, 0.86).lineTo(-0.5, 0.86).lineTo(-1.6, 0.14).closePath()
  b.add('copper', new THREE.ExtrudeGeometry(hood, { depth: 0.8, bevelEnabled: false }), { p: [0, 2.3, -0.45] })
  b.add('copper', box(0.9, H - 3.16, 0.6), { p: [0, 3.16 + (H - 3.16) / 2, 0] })
  b.add('brass', box(3.24, 0.045, 0.03), { p: [0, 2.32, -0.46] })
  b.add('brass', box(3.24, 0.03, 0.03), { p: [0, 2.44, -0.46] })
  b.add('strip', box(2.8, 0.012, 0.03), { p: [0, 2.295, -0.2] })
  return b.build()
})

/** A copper pan, seen from the side with its handle towards +x. */
const pan = model(() =>
  new Builder()
    .add('copper', lathe([[0, 0], [0.15, 0], [0.165, 0.02], [0.175, 0.12], [0.18, 0.125], [0.168, 0.12], [0.155, 0.025], [0, 0.015]], 36))
    .add('brass', box(0.26, 0.012, 0.028), { p: [0.3, 0.1, 0], r: [0, 0, 0.16] })
    .build(),
)

/** A tall stock pot. */
const pot = model(() =>
  new Builder()
    .add('copper', lathe([[0, 0], [0.19, 0], [0.2, 0.02], [0.2, 0.3], [0.212, 0.31], [0.195, 0.31], [0.16, 0.345], [0.03, 0.365], [0, 0.365]], 40))
    .add('brass', new THREE.SphereGeometry(0.026, 14, 10), { p: [0, 0.385, 0] })
    .add('brass', new THREE.TorusGeometry(0.05, 0.01, 8, 18), { p: [0.225, 0.22, 0] })
    .add('brass', new THREE.TorusGeometry(0.05, 0.01, 8, 18), { p: [-0.225, 0.22, 0] })
    .build(),
)

const spices = ['sambar', 'redchutney', 'greens', 'carrot', 'rice', 'vada'] as const
const jars = spices.map((s) =>
  model(() =>
    new Builder()
      .add(s, cyl(0.05, 0.05, 0.12, 18), { p: [0, 0.062, 0] })
      .add('glass', cyl(0.056, 0.056, 0.17, 20), { p: [0, 0.085, 0] })
      .add('brass', cyl(0.058, 0.058, 0.022, 20), { p: [0, 0.18, 0] })
      .build(),
  ),
)

const OVEN = -2.75
const RANGE = 1.5
const SHELVES = [4.75, -5.35]

/** The open kitchen at the end of the hall: fire, copper, spices, and a pass full of plates ready to be served. */
export function Kitchen() {
  const { tier } = getQuality()
  const food = useMemo<Served[]>(() => {
    const names: Served[0][] = ['thali', 'podi', 'paniyaram', 'grill', 'curdrice', 'idli', 'paneer', 'steak']
    const count = tier === 'low' ? 8 : 12
    return Array.from({ length: count }, (_, i) => [names[i % names.length], 4.4 - (i * 8.8) / (count - 1), PASS + 0.002, B - 1.33 + (i % 2 ? 0.06 : -0.06), Math.PI + (i % 3) * 0.5, 1.12])
  }, [tier])
  const spare = useMemo(() => {
    const plates: At[] = []
    SHELVES.forEach((x) => {
      for (let i = 0; i < 9; i++) plates.push([x - 0.45, 1.58 + i * 0.017, B - 0.22, 0, 0.86], [x + 0.05, 1.58 + i * 0.017, B - 0.22, 0, 0.72])
      for (let i = 0; i < 6; i++) plates.push([x + 0.42, 2.13 + i * 0.017, B - 0.22, 0, 0.86])
    })
    return plates
  }, [])
  const shelfPots: At[] = SHELVES.flatMap((x): At[] => [[x - 0.42, 2.13, B - 0.24, 0.3, 0.72], [x, 2.13, B - 0.24, 1, 0.56], [x + 0.5, 1.58, B - 0.22, 0.4, 0.6]])
  const jarSpots = (i: number): At[] => SHELVES.map((x): At => [x - 0.6 + i * 0.24, 2.68, B - 0.2])

  return (
    <group dispose={null}>
      <mesh position={[0, 1.95, WALL]} rotation-y={Math.PI} material={mat('tile')} receiveShadow>
        <planeGeometry args={[13.2, 2.1]} />
      </mesh>
      <mesh position={[0, 3.02, WALL - 0.02]} material={mat('brass')}>
        <boxGeometry args={[13.2, 0.045, 0.05]} />
      </mesh>
      {SHELVES.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.47, B - 0.35]} material={mat('walnut')} receiveShadow>
            <boxGeometry args={[1.9, 0.94, 0.62]} />
          </mesh>
          <mesh position={[0, 0.965, B - 0.36]} material={mat('barmarble')} receiveShadow>
            <boxGeometry args={[1.96, 0.05, 0.68]} />
          </mesh>
          {[1.56, 2.11, 2.66].map((y) => (
            <mesh key={y} position={[0, y, B - 0.21]} material={mat('tablewood')} castShadow receiveShadow>
              <boxGeometry args={[1.7, 0.035, 0.36]} />
            </mesh>
          ))}
          <mesh position={[0, 1.53, B - 0.36]} material={mat('strip')}>
            <boxGeometry args={[1.6, 0.012, 0.02]} />
          </mesh>
        </group>
      ))}
      <Batch parts={plate()} at={spare} cast={false} />
      <Batch parts={pot()} at={[...shelfPots, [RANGE + 0.95, 0.95, B - 0.42, 0.4, 0.95], [SHELVES[0] - 0.4, 0.99, B - 0.42, 0, 0.9], [SHELVES[1] + 0.35, 0.99, B - 0.42, 0, 0.9]]} cast={false} />
      {jars.map((jar, i) => (
        <Batch key={spices[i]} parts={jar()} at={jarSpots(i)} cast={false} />
      ))}
      <Batch parts={oven()} at={[[OVEN, 0, B - 0.52]]} />
      <Batch parts={range()} at={[[RANGE, 0, B - 0.38]]} />
      <Batch parts={pan()} at={[[RANGE - 0.95, 0.95, B - 0.48, 2.2, 1.1], [RANGE - 0.35, 0.95, B - 0.42, 0.9], [RANGE + 0.3, 0.95, B - 0.5, 2.5, 1.1]]} cast={false} />
      <Steam at={[[RANGE - 0.95, 1.05, B - 0.5, 0, 2], [RANGE + 0.3, 1.05, B - 0.5, 0, 2.2]]} />

      {/* the pass */}
      <mesh position={[0, 0.52, B - 1.25]} material={mat('walnut')} castShadow receiveShadow>
        <boxGeometry args={[9.6, 1.04, 0.55]} />
      </mesh>
      <mesh position={[0, 1.07, B - 1.3]} material={mat('barmarble')} castShadow receiveShadow>
        <boxGeometry args={[9.9, 0.05, 0.75]} />
      </mesh>
      <mesh position={[0, 0.07, B - 1.54]} material={mat('strip')}>
        <boxGeometry args={[9.6, 0.012, 0.012]} />
      </mesh>
      <Logo size={0.56} position={[0, 0.57, B - 1.525]} turn={Math.PI} />
      <Dishes items={food} />
      <Batch parts={cloche()} at={[[4.75, PASS, B - 1.3], [-4.75, PASS, B - 1.3]]} cast={false} />
      <Batch parts={pendant()} at={[-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map((x): At => [x, 2.12, B - 1.3, 0, 0.8])} cast={false} />
    </group>
  )
}
