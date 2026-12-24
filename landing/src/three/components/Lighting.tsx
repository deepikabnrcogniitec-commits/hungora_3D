import { Environment, Lightformer, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { getQuality } from '../core/quality'

export const CITY = '/3d/city-dusk.webp'

/** Reflections and soft fill for every scene: the dusk skyline outside, warm lamps inside. */
export function DuskEnvironment() {
  const city = useTexture(CITY)
  city.colorSpace = THREE.SRGBColorSpace
  return (
    <Environment frames={1} resolution={getQuality().tier === 'high' ? 256 : 128} environmentIntensity={1.5}>
      <mesh rotation-y={Math.PI / 2} scale={[-1, 1, 1]}>
        <sphereGeometry args={[60, 40, 24]} />
        <meshBasicMaterial map={city} side={THREE.BackSide} color="#8fa3c0" toneMapped={false} />
      </mesh>
      <mesh position-y={-9} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[120, 120]} />
        <meshBasicMaterial color="#4a3423" />
      </mesh>
      <Lightformer form="rect" color="#ffb067" intensity={5} position={[8, 6, 6]} scale={[9, 2.2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" color="#ffc48a" intensity={3.2} position={[-7, 5, 8]} scale={[5, 1.2, 1]} target={[0, 0, 0]} />
      <Lightformer form="circle" color="#ffd9a8" intensity={9} position={[0, 9, 3]} scale={1.8} target={[0, 0, 0]} />
      {/* a low ring of lamps, so brass and steel have something warm to reflect from any side */}
      {[0.3, 1.5, 2.6, 3.7, 4.9].map((a) => (
        <Lightformer key={a} form="rect" color="#ffbe85" intensity={2.6} position={[Math.sin(a) * 12, -1.2, Math.cos(a) * 12]} scale={[3.4, 2.6, 1]} target={[0, 0, 0]} />
      ))}
      <Lightformer form="rect" color="#6f9ad6" intensity={1.6} position={[-10, 7, -8]} scale={[12, 4, 1]} target={[0, 0, 0]} />
    </Environment>
  )
}

type Vec = [number, number, number]

/** A warm downlight that models its subject and casts the scene's soft shadows. */
export function KeyLight({ at, to, intensity = 60, angle = 0.62, colour = '#ffc48c', reach = 12 }: { at: Vec; to: Vec; intensity?: number; angle?: number; colour?: string; reach?: number }) {
  const q = getQuality()
  return (
    <group>
      <spotLight
        position={at}
        intensity={intensity}
        angle={angle}
        penumbra={0.85}
        color={colour}
        distance={reach}
        decay={1.7}
        castShadow={q.shadows}
        shadow-mapSize={[q.shadowMap || 512, q.shadowMap || 512]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.012}
        shadow-radius={5}
        shadow-camera-near={0.4}
        shadow-camera-far={reach}
        ref={(l: THREE.SpotLight | null) => {
          if (!l) return
          l.target.position.set(...to)
          l.target.updateMatrixWorld()
        }}
      />
    </group>
  )
}
