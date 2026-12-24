import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FramedPrint } from './Prints'
import type { PictureStore } from '../pictureStore'

type Props = { store: PictureStore; position: [number, number, number]; turn: number; w?: number; h?: number; tilt?: number }

/** One large framed photo: whichever picture the page has in front. The others wait behind it and slide forward. */
export function FeatureWall({ store, position, turn, w = 2.1, h = 1.4, tilt = 0 }: Props) {
  const photos = store.use((s) => s.photos)
  const active = store.use((s) => s.active)
  const frames = useRef<THREE.Group>(null)
  const back = -0.14 * (w / 2.1)
  useFrame((_, dt) => {
    frames.current?.children.forEach((c) => {
      const goal = c.userData.i === store.get().active ? 0 : back
      c.position.z += (goal - c.position.z) * (1 - Math.exp(-dt * 6))
    })
  })
  return (
    <group position={position} rotation={[tilt, turn, 0, 'YXZ']} ref={frames}>
      {photos.map((url, i) =>
        url && Math.abs(i - active) < 2 ? (
          <group key={i} position-z={back} userData={{ i }}>
            <FramedPrint url={url} w={w} h={h} glow={0.4} />
          </group>
        ) : null,
      )}
    </group>
  )
}
