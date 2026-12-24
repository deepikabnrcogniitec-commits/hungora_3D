import { useMemo } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { MARK_GOLD, MARK_RED } from '../core/brand'
import { mat } from '../core/materials'

const extrude = (d: string[], depth: number) => {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${d.map((p) => `<path fill-rule="evenodd" d="${p}"/>`).join('')}</svg>`)
  const g = new THREE.ExtrudeGeometry(paths.flatMap((p) => SVGLoader.createShapes(p)), { depth, bevelEnabled: true, bevelSize: 5, bevelThickness: 6, bevelSegments: 3, curveSegments: 14 })
  // the drawing is 584 units tall with y pointing down: make it one unit tall, centred, facing +z
  g.translate(-630, -566, 0)
  g.scale(1 / 584, -1 / 584, 1 / 584)
  const index = g.index
  const pos = g.attributes.position
  if (!index) {
    // flipping y turned the triangles inside out
    for (const a of Object.values(g.attributes) as THREE.BufferAttribute[])
      for (let i = 0; i < pos.count; i += 3)
        for (let k = 0; k < a.itemSize; k++) {
          const one = a.array[(i + 1) * a.itemSize + k]
          a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k]
          a.array[(i + 2) * a.itemSize + k] = one
        }
  }
  g.computeVertexNormals()
  return g
}

/** The Hungora mark as a solid sign: gold letter, red spoon. `size` is its height in metres; it faces +z. */
export function Logo({ size = 0.5, position, turn = 0 }: { size?: number; position: [number, number, number]; turn?: number }) {
  const [gold, red] = useMemo(() => [extrude(MARK_GOLD, 46), extrude([MARK_RED], 46)], [])
  return (
    <group position={position} rotation-y={turn} scale={size} dispose={null}>
      <mesh geometry={gold} material={mat('logogold')} castShadow />
      <mesh geometry={red} material={mat('logored')} castShadow />
    </group>
  )
}
