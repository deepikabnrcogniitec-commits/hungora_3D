import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Batch, type At } from './Batch'
import { overUi } from './overUi'
import { drawCard } from '../core/textures'
import { roundTable, ropeChair, velvetChair } from '../models/furniture'
import { placeSetting, tableLamp } from '../models/tableware'
import { layoutTables, seatingStore, tableState, type Placed } from '../seating'
import { TABLE_Y } from '../environments/layout'

const RADII = [0.4, 0.55, 0.75, 0.95]

const ring = (p: Placed, distance: number, y: number, turn: number): At[] => {
  const n = Math.min(12, p.table.capacity)
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 4 + (i / n) * Math.PI * 2
    return [p.x + Math.sin(a) * distance * p.scale, y * p.scale, p.z + Math.cos(a) * distance * p.scale, a + turn, p.scale]
  })
}

/** Table number on a disc: ivory if it can be booked, dark if it cannot, gold when chosen. */
function Badge({ label, look, at }: { label: string; look: 'free' | 'off' | 'chosen' | 'hover'; at: [number, number, number] }) {
  const map = useMemo(
    () =>
      drawCard(192, 192, (c) => {
        const off = look === 'off'
        c.beginPath()
        c.arc(96, 96, 84, 0, Math.PI * 2)
        c.fillStyle = look === 'chosen' ? '#f9a91b' : off ? '#1c2733' : '#f6eee1'
        c.fill()
        c.lineWidth = 7
        c.strokeStyle = look === 'hover' ? '#f9a91b' : off ? '#5d6a77' : '#0c2f4e'
        c.stroke()
        c.fillStyle = off ? '#a4aeb8' : '#0b1c2c'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `700 ${label.length > 2 ? 66 : 88}px Catamaran, sans-serif`
        c.fillText(label, 96, 104)
        if (off) {
          c.beginPath()
          c.moveTo(44, 148)
          c.lineTo(148, 44)
          c.stroke()
        }
      }),
    [label, look],
  )
  const size = look === 'chosen' || look === 'hover' ? 0.92 : 0.72
  return (
    <sprite position={at} scale={[size, size, 1]} renderOrder={5}>
      <spriteMaterial map={map} depthTest={false} transparent toneMapped={false} fog={false} />
    </sprite>
  )
}

/** The restaurant's real tables. Free tables are laid and have their lamp lit; the rest stay bare. */
export function SeatingPlan() {
  const tables = seatingStore.use((s) => s.tables)
  const guests = seatingStore.use((s) => s.guests)
  const selected = seatingStore.use((s) => s.selected)
  const hover = seatingStore.use((s) => s.hover)
  const plan = useMemo(() => layoutTables(tables), [tables])

  const m = useMemo(() => {
    const free = plan.filter((p) => tableState(p.table, guests) === 'free')
    const chairs = (outside: boolean) => plan.filter((p) => (p.table.type === 'outdoor') === outside).flatMap((p) => ring(p, p.r + 0.29, 0, Math.PI))
    return {
      tops: RADII.map((r) => plan.filter((p) => p.r === r).map((p): At => [p.x, 0, p.z, 0, p.scale])),
      velvet: chairs(false),
      rope: chairs(true),
      laid: free.flatMap((p) => ring(p, p.r - 0.18, TABLE_Y + 0.001, 0)),
      lamps: free.map((p): At => [p.x, TABLE_Y * p.scale, p.z, 0, p.scale]),
    }
  }, [plan, guests])

  // numbers show from above, where they help; down in the room they would block the view
  const badges = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    if (badges.current) badges.current.visible = camera.position.y > 5
  })

  const chosen = plan.find((p) => p.table._id === selected)
  return (
    <group>
      {RADII.map((r, i) => m.tops[i].length > 0 && <Batch key={r} parts={roundTable(r)} at={m.tops[i]} />)}
      {m.velvet.length > 0 && <Batch parts={velvetChair()} at={m.velvet} />}
      {m.rope.length > 0 && <Batch parts={ropeChair()} at={m.rope} />}
      {m.laid.length > 0 && <Batch parts={placeSetting()} at={m.laid} cast={false} />}
      {m.lamps.length > 0 && <Batch parts={tableLamp()} at={m.lamps} />}
      {plan.map((p) => {
        const id = p.table._id
        const free = tableState(p.table, guests) === 'free'
        return (
            <mesh
              key={id}
              position={[p.x, 0.6, p.z]}
              onPointerOver={(e) => {
                e.stopPropagation()
                seatingStore.set({ hover: id })
                document.body.style.cursor = free ? 'pointer' : 'not-allowed'
              }}
              onPointerOut={() => {
                if (seatingStore.get().hover === id) seatingStore.set({ hover: '' })
                document.body.style.cursor = ''
              }}
              onClick={(e) => {
                if (overUi(e)) return
                e.stopPropagation()
                if (free) seatingStore.set({ selected: id })
              }}
            >
              <cylinderGeometry args={[(p.r + 0.5) * p.scale, (p.r + 0.5) * p.scale, 1.4, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
        )
      })}
      <group ref={badges}>
        {plan.map(({ table: t, x, z, scale }) => (
          <Badge
            key={t._id}
            label={String(t.number)}
            look={t._id === selected ? 'chosen' : tableState(t, guests) !== 'free' ? 'off' : t._id === hover ? 'hover' : 'free'}
            at={[x, 1.55 * scale + 0.1, z]}
          />
        ))}
      </group>
      {chosen && (
          <mesh position={[chosen.x, 0.012, chosen.z]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[(chosen.r + 0.62) * chosen.scale, (chosen.r + 0.7) * chosen.scale, 72]} />
            <meshBasicMaterial color="#f9a91b" side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
      )}
      {/* always there, only dimmed: adding a light would rebuild every material and freeze the page */}
      <pointLight position={[chosen?.x ?? 0, 1.9, chosen?.z ?? 8]} color="#ffc27d" intensity={chosen ? 5 : 0} distance={4} decay={1.8} />
    </group>
  )
}
