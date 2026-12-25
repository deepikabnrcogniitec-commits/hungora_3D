import { useMemo } from 'react'
import * as THREE from 'three'
import { FramedPrint } from '../components/Prints'
import { Batch, type At } from '../components/Batch'
import { Builder, model } from '../core/geometry'
import { mat } from '../core/materials'
import { getQuality } from '../core/quality'
import { unsplash } from '../../content/photos'
import { HALL, TERRACE } from './layout'

/** The menu, photographed: large prints of the food along the right-hand wall of the dining hall. */
const prints: [id: string, z: number][] = [
  ['photo-1668236543090-82eba5ee5976', 6.7],
  ['photo-1742281257687-092746ad6021', 9.1],
  ['photo-1736239092023-ba677fd6751c', 11.5],
]

const lamp = model(() =>
  new Builder()
    .add('brass', new THREE.CylinderGeometry(0.018, 0.018, 0.6, 14), { p: [0, 0, 0.16], r: [0, 0, Math.PI / 2] })
    .add('brass', new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8), { p: [0, 0, 0.08], r: [Math.PI / 2, 0, 0] })
    .add('bulb', new THREE.BoxGeometry(0.56, 0.006, 0.014), { p: [0, -0.017, 0.16] })
    .build(),
)

export function FoodWall() {
  const x = HALL.x - 0.16
  return (
    <group>
      {prints.map(([id, z]) => (
        <group key={id} position={[x, 2.0, z]} rotation-y={-Math.PI / 2}>
          <FramedPrint url={unsplash(id, 900, 600)} w={1.8} h={1.2} glow={0.5} />
        </group>
      ))}
      <Batch parts={lamp()} at={prints.map(([, z]): At => [x, 2.74, z, -Math.PI / 2])} cast={false} />
    </group>
  )
}

/** Strings of warm bulbs over the terrace. */
export function Festoon() {
  const { wires, bulbs } = useMemo(() => {
    const bulbs: At[] = []
    const wires = [-2.6, -0.2, 2.2].map((z, row) => {
      const at = (t: number) => new THREE.Vector3(-TERRACE.x + t * (TERRACE.x * 2 - 5.2), 3.15 - Math.sin(((t * 3) % 1) * Math.PI) * 0.38, z + Math.sin(t * 5 + row) * 0.15)
      const n = getQuality().tier === 'low' ? 20 : 32
      for (let i = 0; i < n; i++) {
        const p = at((i + 0.5) / n)
        bulbs.push([p.x, p.y - 0.05, p.z])
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => at(i / 48))), 96, 0.006, 5)
    })
    return { wires, bulbs }
  }, [])
  const bulb = useMemo(() => new Builder().add('bulb', new THREE.SphereGeometry(0.03, 12, 10)).build(), [])
  return (
    <group dispose={null}>
      {wires.map((g, i) => (
        <mesh key={i} geometry={g} material={mat('black')} />
      ))}
      <Batch parts={bulb} at={bulbs} cast={false} />
    </group>
  )
}
