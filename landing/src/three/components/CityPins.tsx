import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Model } from './Batch'
import { overUi } from './overUi'
import { pin } from '../models/objects'
import { pinStore, resultStore } from '../pictureStore'
import { prefersReducedMotion } from '../core/quality'

const RAIL = { y: 1.073, z: -3.88, from: 0.1, to: 3.9 }

/** One brass pin on the terrace rail for each restaurant found. The one being looked at stands tallest. */
export function CityPins({ onPick }: { onPick?: (i: number) => void }) {
  const names = pinStore.use((s) => s.names)
  const group = useRef<THREE.Group>(null)
  const hover = useRef(-1)
  const n = names.length
  const step = Math.min(0.8, (RAIL.to - RAIL.from) / Math.max(1, n - 1))
  const start = (RAIL.from + RAIL.to) / 2 - (step * (n - 1)) / 2

  useFrame((_, dt) => {
    const { active } = resultStore.get()
    const k = prefersReducedMotion() ? 1 : 1 - Math.exp(-dt * 7)
    group.current?.children.forEach((c, i) => {
      const goal = i === active ? 3.1 : i === hover.current ? 2.2 : 1.5
      c.scale.setScalar(c.scale.x + (goal - c.scale.x) * k)
    })
  })

  return (
    <group ref={group}>
      {names.map((name, i) => (
        <group
          key={`${name}${i}`}
          position={[start + i * step, RAIL.y, RAIL.z]}
          scale={0.01}
          onPointerOver={(e) => {
            e.stopPropagation()
            hover.current = i
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            hover.current = -1
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            if (overUi(e)) return
            e.stopPropagation()
            resultStore.set({ active: i })
            onPick?.(i)
          }}
        >
          <Model parts={pin()} />
        </group>
      ))}
    </group>
  )
}
