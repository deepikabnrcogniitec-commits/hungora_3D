import { useMemo } from 'react'
import * as THREE from 'three'
import { Batch, type At } from '../components/Batch'
import { Logo } from '../components/Logo'
import { getQuality } from '../core/quality'
import { mat } from '../core/materials'
import { box, type Part } from '../core/geometry'
import { banquette, roundTable, velvetChair } from '../models/furniture'
import { bottle, flowers, pendant, squatBottle } from '../models/decor'
import { placeSetting, tableLamp, votive } from '../models/tableware'
import { Grounding } from './Terrace'
import { CHEF, CHEF_RADIUS, HALL, TABLE_Y, hallTables, seats, settings } from './layout'

const { x: X, front: F, back: B, height: H } = HALL
const depth = B - F
const mid = (F + B) / 2

const slat: Part[] = [{ geo: box(0.055, H - 0.5, 0.06), mat: 'walnut' }]
const archShape = (w: number, h: number) => {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, h - w / 2)
  s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false)
  s.closePath()
  return s
}

/** The lit back wall: five arched niches of bottles behind the bar. */
function BackBar() {
  const arches = [-5.2, -2.6, 0, 2.6, 5.2]
  const niche = useMemo(() => {
    const g = new THREE.ShapeGeometry(archShape(1.7, 2.7), 24)
    const pos = g.attributes.position
    const uv = g.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.7 + 0.5, 1 - ((pos.getY(i) * 2.2) / 2.7) % 1)
    return g
  }, [])
  const trim = useMemo(() => {
    const pts = archShape(1.76, 2.73).getSpacedPoints(80).map((p) => new THREE.Vector3(p.x, p.y, 0))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.026, 8)
  }, [])
  const shelves = [0.02, 0.7, 1.38]
  const bottles = useMemo(() => {
    const tall: At[] = []
    const squat: At[] = []
    arches.forEach((ax, a) =>
      shelves.forEach((sy, s) => {
        for (let i = 0; i < 9; i++) {
          const x = ax - 0.68 + i * 0.17
          ;((i * 7 + a * 3 + s * 5) % 5 < 2 ? squat : tall).push([x, 1.02 + sy, B - 0.17, i, 1.15 + ((i + a) % 3) * 0.12])
        }
      }),
    )
    return { tall, squat }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group dispose={null}>
      {arches.map((ax) => (
        <group key={ax} position={[ax, 1, B - 0.03]} rotation-y={Math.PI}>
          <mesh geometry={niche} material={mat('niche')} />
          <mesh geometry={trim} material={mat('brass')} />
          {shelves.map((sy) => (
            <mesh key={sy} position={[0, sy, 0.14]} material={mat('bronze')}>
              <boxGeometry args={[1.68, 0.022, 0.24]} />
            </mesh>
          ))}
        </group>
      ))}
      <Batch parts={bottle()} at={bottles.tall} cast={false} />
      <Batch parts={squatBottle()} at={bottles.squat} cast={false} />
      <mesh position={[0, 0.52, B - 1.25]} material={mat('walnut')} castShadow receiveShadow>
        <boxGeometry args={[9.6, 1.04, 0.55]} />
      </mesh>
      <mesh position={[0, 1.07, B - 1.3]} material={mat('barmarble')} castShadow receiveShadow>
        <boxGeometry args={[9.9, 0.05, 0.75]} />
      </mesh>
      <mesh position={[0, 0.07, B - 1.54]} material={mat('strip')}>
        <boxGeometry args={[9.6, 0.012, 0.012]} />
      </mesh>
      <Logo size={0.56} position={[0, 0.57, B - 1.525]} turn={Math.PI} />
    </group>
  )
}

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

/** The indoor dining room: marble tables, blue velvet, brass pendants and a lit bar wall. `open` lifts off the ceiling. */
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
      <BackBar />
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
          <Batch parts={roundTable(CHEF_RADIUS)} at={[[CHEF[0], 0, CHEF[1]]]} />
          <Grounding at={[CHEF]} size={3.8} strength={0.85} />
        </>
      )}
      {hallTables.slice(0, Math.max(1, lights - 2)).map(([x, z]) => (
        <pointLight key={`${x}${z}`} position={[x, 1.95, z]} color="#ffbd7a" intensity={4} distance={5.5} decay={1.9} />
      ))}
      <hemisphereLight args={['#ffd9b0', '#3a2a1e', 0.55]} position={[0, H, mid]} />
      {lights > 2 && <pointLight position={[0, 2.7, B - 1.9]} color="#ffb870" intensity={16} distance={9} decay={1.6} />}
      {lights > 3 && [-1, 1].map((s) => <pointLight key={s} position={[s * 6.4, 3.3, mid]} color="#ffb06a" intensity={12} distance={9} decay={1.6} />)}
    </group>
  )
}
