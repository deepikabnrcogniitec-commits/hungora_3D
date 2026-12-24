import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FramedPrint } from './Prints'
import { featuredStore } from '../featuredStore'

/** One large framed photo on the slatted wall: the featured restaurant the visitor is pointing at. */
export function FeatureWall({ position, turn }: { position: [number, number, number]; turn: number }) {
  const photos = featuredStore.use((s) => s.photos)
  const active = featuredStore.use((s) => s.active)
  const frames = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    frames.current?.children.forEach((c, i) => {
      const goal = i === active ? 0 : -0.14
      c.position.z += (goal - c.position.z) * (1 - Math.exp(-dt * 6))
    })
  })
  if (!photos.length) return null
  return (
    <group position={position} rotation-y={turn} ref={frames}>
      {photos.map((url, i) => (
        <group key={i} position-z={i === active ? 0 : -0.14}>
          <FramedPrint url={url} w={2.1} h={1.4} glow={0.4} />
        </group>
      ))}
    </group>
  )
}
