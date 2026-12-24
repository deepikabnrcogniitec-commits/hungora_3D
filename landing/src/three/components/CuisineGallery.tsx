import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FramedPrint } from './Prints'
import { createStore } from '../core/store'
import { cuisines } from '../../content/cuisines'
import { prefersReducedMotion } from '../core/quality'

/** Which cuisine the visitor is looking at. The page's buttons and the 3D frames both use it. */
export const cuisineStore = createStore({ active: 0 })

const STEP = (Math.PI * 2) / cuisines.length
const R = 2.15

/** Framed dishes hanging in a ring around the chef's table. The ring turns to bring the chosen cuisine forward. */
export function CuisineGallery({ centre }: { centre: [number, number, number] }) {
  const ring = useRef<THREE.Group>(null)
  const active = cuisineStore.use((s) => s.active)
  const turn = useRef(0)

  useFrame((_, dt) => {
    // take the short way round
    const target = active * STEP
    const delta = THREE.MathUtils.euclideanModulo(target - turn.current + Math.PI, Math.PI * 2) - Math.PI
    turn.current += prefersReducedMotion() ? delta : delta * (1 - Math.exp(-dt * 3))
    if (ring.current) ring.current.rotation.y = turn.current
  })

  return (
    <group ref={ring} position={centre}>
      {cuisines.map((c, i) => {
        const a = -i * STEP
        return (
          <group
            key={c.name}
            position={[Math.sin(a) * R, 0, Math.cos(a) * R]}
            rotation-y={a}
            onClick={(e) => {
              e.stopPropagation()
              cuisineStore.set({ active: i })
            }}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <FramedPrint url={c.image} w={0.98} h={0.98} glow={i === active ? 0.7 : 0.22} />
            {[-0.4, 0.4].map((x) => (
              <mesh key={x} position={[x, 1.5, 0]}>
                <cylinderGeometry args={[0.0025, 0.0025, 2, 5]} />
                <meshStandardMaterial color="#8a6034" metalness={0.9} roughness={0.4} />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}
