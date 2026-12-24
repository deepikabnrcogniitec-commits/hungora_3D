import { useMemo } from 'react'
import * as THREE from 'three'
import { MeshReflectorMaterial, useTexture } from '@react-three/drei'
import { Batch, type At } from '../components/Batch'
import { Foliage } from '../components/Organic'
import { CITY } from '../components/Lighting'
import { getQuality } from '../core/quality'
import { blob, stone } from '../core/textures'
import { mat } from '../core/materials'
import { clothTable, ropeChair } from '../models/furniture'
import { flowers, lantern, planterBox, pot } from '../models/decor'
import { placeSetting, slatePlate, tableLamp, votive } from '../models/tableware'
import { TABLE_Y, TERRACE, seats, settings, terraceTables } from './layout'

/** The Chennai skyline at blue hour, wrapped around the terrace. */
export function Skyline() {
  const city = useTexture(CITY)
  city.colorSpace = THREE.SRGBColorSpace
  city.anisotropy = 8
  // 170° of arc; the photo's horizon sits at 37.5% of its height
  const arc = (170 / 180) * Math.PI
  const r = 60
  const h = (r * arc) / 3
  return (
    <group position={[0, 1.55 + h * 0.125, 0]}>
      <mesh rotation-y={Math.PI + arc / 2} scale={[-1, 1, 1]}>
        <cylinderGeometry args={[r, r, h, 80, 1, true, 0, arc]} />
        <meshBasicMaterial map={city} side={THREE.DoubleSide} color="#d7dfee" fog={false} />
      </mesh>
      <mesh position-y={h / 2 - 0.4}>
        <sphereGeometry args={[r + 1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#122540" side={THREE.BackSide} />
      </mesh>
    </group>
  )
}

/** Soft contact shadows that sit furniture on the floor. */
export function Grounding({ at, size, strength = 0.75 }: { at: [number, number][]; size: number; strength?: number }) {
  return (
    <group>
      {at.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.004 + i * 0.0002, z]} rotation-x={-Math.PI / 2} renderOrder={1}>
          <planeGeometry args={[size, size]} />
          <meshBasicMaterial map={blob()} color="#000" transparent opacity={strength} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Floor() {
  const { rich } = getQuality()
  const map = useMemo(() => {
    const t = stone().clone()
    t.repeat.set(4.5, 2)
    t.needsUpdate = true
    return t
  }, [])
  const size: [number, number] = [TERRACE.x * 2, TERRACE.back - TERRACE.front]
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={rich ? undefined : mat('stone')} dispose={null}>
      <planeGeometry args={size} />
      {rich && (
        <MeshReflectorMaterial
          map={map}
          bumpMap={map}
          bumpScale={0.4}
          resolution={512}
          blur={[320, 90]}
          mixBlur={1}
          mixStrength={5}
          mixContrast={1}
          mirror={0}
          depthScale={0.6}
          minDepthThreshold={0.2}
          maxDepthThreshold={1.3}
          roughness={0.5}
          metalness={0.1}
        />
      )}
    </mesh>
  )
}

const RAIL_Z = TERRACE.front + 0.12

function Railing() {
  const glass = mat('pane')
  const bronze = mat('bronze')
  const panels = 10
  const w = (TERRACE.x * 2) / panels
  return (
    <group dispose={null}>
      <mesh position={[0, 0.09, RAIL_Z]} material={mat('planter')} receiveShadow>
        <boxGeometry args={[TERRACE.x * 2, 0.18, 0.26]} />
      </mesh>
      <mesh position={[0, 0.012, RAIL_Z + 0.145]} material={mat('strip')}>
        <boxGeometry args={[TERRACE.x * 2, 0.014, 0.012]} />
      </mesh>
      {Array.from({ length: panels }, (_, i) => (
        <mesh key={i} position={[-TERRACE.x + w * (i + 0.5), 0.6, RAIL_Z]} material={glass}>
          <boxGeometry args={[w - 0.03, 0.88, 0.014]} />
        </mesh>
      ))}
      <mesh position={[0, 1.055, RAIL_Z]} material={bronze}>
        <boxGeometry args={[TERRACE.x * 2, 0.035, 0.06]} />
      </mesh>
    </group>
  )
}

const planters: At[] = [[-7.1, 0, -3.35], [-1.9, 0, -3.45], [7.4, 0, -3.35]]
const pots: At[] = [[8.2, 0, 3.2, 0, 1.3], [-8.2, 0, 3.2, 0, 1.3], [2.4, 0, 3.5, 0, 1.1], [-2.4, 0, 3.5, 0, 1.1]]
const lanterns: At[] = [[-4.6, 0, -3.35, 0.2, 1.15], [1.75, 0, -3.35, -0.1, 1.25], [2.15, 0, -3.2, 0.5, 0.85], [5.4, 0, -3.4, 0.3, 1.15], [-1.75, 0, 3.3, 0.2, 1.1], [1.75, 0, 3.3, 0.2, 1.1]]

/** The rooftop terrace: tables under the sky, planting, lanterns and the city beyond the rail. */
export function Terrace({ furnished = true, canopy = true }: { furnished?: boolean; canopy?: boolean }) {
  const { lights } = getQuality()
  const bushes = useMemo(
    () => [
      ...planters.flatMap(([x, , z]) => [-0.8, -0.27, 0.27, 0.8].map((o, i) => ({ at: [x + o, 0.52, z] as [number, number, number], size: [0.42, 0.34 + (i % 2) * 0.12, 0.28] as [number, number, number], count: 210 }))),
      ...pots.map(([x, , z, , s = 1]) => ({ at: [x, 0.5 * s, z] as [number, number, number], size: [0.5, 1.05, 0.5] as [number, number, number], count: 330, leaf: 0.24 })),
    ],
    [],
  )
  const chairs = useMemo(() => terraceTables.flatMap((t, i) => seats(t, i === 0 ? 3 : 4, 0.82, i === 0 ? Math.PI * 0.62 : Math.PI / 4)), [])
  const laid = useMemo(() => terraceTables.flatMap((t) => settings(t, 4, 0.27, Math.PI / 4)), [])
  const tops = useMemo(() => terraceTables.map(([x, z]): At => [x, 0, z, 0]), [])
  const centre = useMemo(() => terraceTables.map(([x, z]): At => [x - 0.02, TABLE_Y, z]), [])

  return (
    <group>
      <Skyline />
      <Floor />
      <Railing />
      <Batch parts={planterBox()} at={planters} />
      <Batch parts={pot()} at={pots} />
      <Foliage bushes={bushes} />
      <Batch parts={lantern()} at={lanterns} />
      {furnished && (
        <>
          <Batch parts={clothTable()} at={tops} />
          <Batch parts={ropeChair()} at={chairs} />
          <Batch parts={placeSetting()} at={laid} />
          <Batch parts={slatePlate()} at={terraceTables.slice(1).flatMap((t) => settings(t, 2, 0.27, Math.PI / 4)).map(([x, y, z, r]) => [x, y + 0.012, z, r] as At)} />
          <Batch parts={tableLamp()} at={centre} />
          <Batch parts={flowers()} at={centre.map(([x, y, z]) => [x - 0.13, y, z + 0.05])} />
          <Batch parts={votive()} at={centre.map(([x, y, z]) => [x + 0.12, y, z - 0.06, 0, 0.75])} />
          <Grounding at={terraceTables} size={2.6} />
        </>
      )}

      {/* the canopy and its column, on the right as in the Hungora film */}
      <group dispose={null} visible={canopy}>
        <mesh position={[6.6, 3.35, 0.4]} material={mat('darkwood')} castShadow>
          <boxGeometry args={[5, 0.22, 7.4]} />
        </mesh>
        <mesh position={[4.12, 3.35, 0.4]} material={mat('bronze')}>
          <boxGeometry args={[0.04, 0.3, 7.46]} />
        </mesh>
        <mesh position={[4.75, 1.65, -2.95]} material={mat('bronze')} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 3.3, 40]} />
        </mesh>
        {[[5.2, -2], [6.9, -2], [5.2, 0.4], [6.9, 0.4], [5.2, 2.6], [6.9, 2.6]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 3.235, z]} rotation-x={Math.PI / 2} material={mat('bulb')}>
            <circleGeometry args={[0.045, 20]} />
          </mesh>
        ))}
      </group>

      <pointLight position={[0.6, 1.04, -1.45]} color="#ffb768" intensity={0.55} distance={2.6} decay={2} />
      {lights > 2 && <pointLight position={[1.9, 0.5, -3]} color="#ff9b47" intensity={1.3} distance={3.4} decay={2} />}
      {lights > 2 && <pointLight position={[-3.4, 0.55, -2.9]} color="#ff9b47" intensity={1.5} distance={4} decay={2} />}
      {lights > 3 && <pointLight position={[5.8, 2.7, -0.6]} color="#ffb870" intensity={5} distance={6} decay={2} />}
      <directionalLight position={[-6, 8, -10]} color="#7f9fd4" intensity={0.55} />
    </group>
  )
}
