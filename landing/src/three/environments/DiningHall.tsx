import { useMemo } from 'react'
import { Batch, type At } from '../components/Batch'
import { getQuality } from '../core/quality'
import { mat } from '../core/materials'
import { box, type Part } from '../core/geometry'
import { banquette, roundTable, velvetChair } from '../models/furniture'
import { flowers, pendant } from '../models/decor'
import { placeSetting, tableLamp, votive } from '../models/tableware'
import { Grounding } from './Terrace'
import { Kitchen } from './Kitchen'
import { CHEF, CHEF_RADIUS, HALL, TABLE_Y, hallTables, seats, settings } from './layout'

const { x: X, front: F, back: B, height: H } = HALL
const depth = B - F
const mid = (F + B) / 2

const slat: Part[] = [{ geo: box(0.055, H - 0.5, 0.06), mat: 'walnut' }]
/** Glazed front between hall and terrace, open in the middle so the camera can walk through. */
function Facade() {
  const posts: At[] = [-8, -6, -4, -2, 2, 4, 6, 8].map((x) => [x, 0, F])
  const post: Part[] = useMemo(() => {
    const g = box(0.07, H, 0.12)
    g.translate(0, H / 2, 0)
    return [{ geo: g, mat: 'bronze' }]
  }, [])
  return (
    <group dispose={null}>
      <Batch parts={post} at={posts} />
      {[-7, -5, -3, 3, 5, 7].map((x) => (
        <mesh key={x} position={[x, H / 2, F]} material={mat('pane')}>
          <planeGeometry args={[1.93, H - 0.1]} />
        </mesh>
      ))}
      <mesh position={[0, 3.05, F]} material={mat('bronze')}>
        <boxGeometry args={[X * 2, 0.07, 0.12]} />
      </mesh>
      <mesh position={[0, H + 0.12, F - 0.1]} material={mat('bronze')}>
        <boxGeometry args={[X * 2 + 0.6, 0.35, 0.5]} />
      </mesh>
    </group>
  )
}

/** The indoor dining room: marble tables, blue velvet, brass pendants and an open kitchen. `open` lifts off the ceiling. */
export function DiningHall({ furnished = true, chef = true, open = false }: { furnished?: boolean; chef?: boolean; open?: boolean }) {
  const { lights, tier } = getQuality()
  const slats = useMemo(() => {
    const out: At[] = []
    const gap = tier === 'low' ? 0.22 : 0.13
    for (let z = F + 0.3; z < B - 0.1; z += gap) out.push([-X + 0.05, H / 2 + 0.2, z, Math.PI / 2], [X - 0.05, H / 2 + 0.2, z, Math.PI / 2])
    return out
  }, [tier])
  const sofas = useMemo(() => {
    const out: At[] = []
    for (let i = 0; i < 6; i++) out.push([-X + 0.42, 0, 5.9 + i * 1.62, Math.PI / 2], [X - 0.42, 0, 5.9 + i * 1.62, -Math.PI / 2])
    return out
  }, [])
  const tables = useMemo(() => hallTables.map(([x, z]): At => [x, 0, z]), [])
  const chairs = useMemo(() => [...hallTables.flatMap((t) => seats(t, 4, 0.83, Math.PI / 4)), ...(chef ? seats(CHEF, 6, CHEF_RADIUS + 0.42, Math.PI / 6) : [])], [chef])
  const laid = useMemo(() => hallTables.flatMap((t) => settings(t, 4, 0.37, Math.PI / 4)), [])
  const pendants = useMemo(() => [...hallTables.map(([x, z]): At => [x, 1.95, z]), ...([-0.62, 0, 0.62].map((x) => [CHEF[0] + x, 2.05, CHEF[1]]) as At[])], [])

  return (
    <group>
      <group dispose={null}>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, mid]} material={mat('hallfloor')} receiveShadow>
          <planeGeometry args={[X * 2, depth]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, H, mid]} material={mat('ceiling')} visible={!open}>
          <planeGeometry args={[X * 2, depth]} />
        </mesh>
        <mesh position={[0, H / 2, B]} rotation-y={Math.PI} material={mat('plaster')} receiveShadow>
          <planeGeometry args={[X * 2, H]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * X, H / 2, mid]} rotation-y={(-s * Math.PI) / 2} material={mat('plaster')} receiveShadow>
            <planeGeometry args={[depth, H]} />
          </mesh>
        ))}
        {[6, 8.5, 11, 13.5, 16].map((z) => (
          <mesh key={z} position={[0, H - 0.13, z]} material={mat('darkwood')} visible={!open}>
            <boxGeometry args={[X * 2, 0.26, 0.18]} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (X - 0.12), H - 0.18, mid]} material={mat('strip')}>
            <boxGeometry args={[0.02, 0.02, depth - 0.4]} />
          </mesh>
        ))}
      </group>
      <Batch parts={slat} at={slats} cast={false} />
      <Batch parts={banquette()} at={sofas} cast={false} />
      <Kitchen />
      <Facade />
      {!open && <Batch parts={pendant()} at={pendants} cast={false} />}
      {furnished && (
        <>
          <Batch parts={roundTable(0.55)} at={tables} />
          <Batch parts={velvetChair()} at={chairs} />
          <Batch parts={placeSetting()} at={laid} />
          <Batch parts={tableLamp()} at={hallTables.map(([x, z]) => [x, TABLE_Y, z])} />
          <Batch parts={flowers()} at={hallTables.map(([x, z]) => [x - 0.12, TABLE_Y, z + 0.04])} />
          <Batch parts={votive()} at={hallTables.map(([x, z]) => [x + 0.11, TABLE_Y, z - 0.05, 0, 0.7])} />
          <Grounding at={hallTables} size={2.6} strength={0.8} />
        </>
      )}
      {chef && (
        <>
          <Batch parts={roundTable(CHEF_RADIUS, 'tablewood')} at={[[CHEF[0], 0, CHEF[1]]]} />
          <Grounding at={[CHEF]} size={3.8} strength={0.85} />
        </>
      )}
      {hallTables.slice(0, Math.max(1, lights - 2)).map(([x, z]) => (
        <pointLight key={`${x}${z}`} position={[x, 1.95, z]} color="#ffbd7a" intensity={6.5} distance={6.5} decay={1.9} />
      ))}
      <hemisphereLight args={['#ffdcb4', '#5a3d26', 1.15]} position={[0, H, mid]} />
      {lights > 2 && <pointLight position={[0, 2.75, B - 1.75]} color="#ffc48a" intensity={19} distance={9} decay={1.6} />}
      {lights > 3 && [-1, 1].map((s) => <pointLight key={s} position={[s * 6.4, 3.3, mid]} color="#ffb06a" intensity={22} distance={11} decay={1.6} />)}
    </group>
  )
}
