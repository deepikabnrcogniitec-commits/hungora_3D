import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FramedPrint } from './Prints'
import { cuisineStore } from '../cuisineStore'
import { cuisines } from '../../content/cuisines'
import { prefersReducedMotion } from '../core/quality'


const STEP = (Math.PI * 2) / cuisines.length
const R = 1.75
const SIZE = 0.8
/** how far above its place the ring waits, hidden above the ceiling */
const UP = 3.1

/** Framed dishes hanging in a ring around the chef's table. The ring turns to bring the chosen cuisine forward. */
export function CuisineGallery({ centre }: { centre: [number, number, number] }) {
  const lift = useRef(cuisineStore.get().shown ? 0 : UP)
  const ring = useRef<THREE.Group>(null)
  const active = cuisineStore.use((s) => s.active)
  const turn = useRef(0)

  useFrame((_, dt) => {
    // take the short way round
    const target = active * STEP
    const delta = THREE.MathUtils.euclideanModulo(target - turn.current + Math.PI, Math.PI * 2) - Math.PI
    turn.current += prefersReducedMotion() ? delta : delta * (1 - Math.exp(-dt * 3))
    const rest = cuisineStore.get().shown ? 0 : UP
    lift.current += prefersReducedMotion() ? rest - lift.current : (rest - lift.current) * (1 - Math.exp(-dt * 2.6))
    if (!ring.current) return
    ring.current.rotation.y = turn.current
    ring.current.position.y = centre[1] + lift.current
    ring.current.visible = lift.current < UP - 0.05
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
              // ignore clicks meant for the page's own links and buttons
              if ((e.nativeEvent.target as Element).closest('a, button, input')) return
              e.stopPropagation()
              cuisineStore.set({ active: i })
            }}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <FramedPrint url={c.image} w={SIZE} h={SIZE} glow={i === active ? 0.7 : 0.22} />
            {[-0.33, 0.33].map((x) => (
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
