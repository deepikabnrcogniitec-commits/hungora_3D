import { useMemo } from 'react'
import { drawCard } from '../core/textures'

const rows = [
  ['7:30 PM', 'Table for 4', 'T-06', 'Confirmed', '#7ccf9f'],
  ['7:45 PM', 'Anniversary, 2', 'T-11', 'Held 4:12', '#f9a91b'],
  ['8:00 PM', 'Table for 6', 'T-02', 'Seated', '#8fc3ff'],
  ['8:15 PM', 'Table for 3', 'T-09', 'Pending', '#cfc9be'],
]
const stats = [
  ['Covers tonight', '128', '+18% vs last Fri'],
  ['Tables live', '14/18', '4 free at 8:30'],
  ['Receivable', '₹42,860', 'Next payout Mon'],
]

/** The owner panel preview on a tablet, lying on the host stand. Lies flat, with its top edge towards −z. */
export function Tablet() {
  const screen = useMemo(
    () =>
      drawCard(1400, 1000, (c) => {
        const text = (s: string, x: number, y: number, size: number, colour: string, weight = 500, align: CanvasTextAlign = 'left') => {
          c.font = `${weight} ${size}px Catamaran, sans-serif`
          c.fillStyle = colour
          c.textAlign = align
          c.fillText(s, x, y)
        }
        c.fillStyle = '#0a1d30'
        c.fillRect(0, 0, 1400, 1000)
        text('HUNGORA', 60, 100, 50, '#f9a91b', 700)
        text('owner.hungora.com', 1340, 98, 32, '#a9b9c8', 500, 'right')
        stats.forEach(([label, value, note], i) => {
          const x = 60 + i * 440
          text(label, x, 208, 32, '#a9b9c8')
          text(value, x, 292, 80, '#ffffff', 700)
          text(note, x, 340, 30, '#7ccf9f')
        })
        c.fillStyle = 'rgba(255,255,255,.16)'
        c.fillRect(60, 396, 1280, 2)
        text('Live bookings', 60, 470, 40, '#ffffff', 700)
        rows.forEach(([time, guest, table, status, colour], i) => {
          const y = 562 + i * 112
          text(time, 60, y, 38, '#a9b9c8')
          text(guest, 300, y, 40, '#ffffff', 600)
          text(table, 760, y, 38, '#a9b9c8')
          text(status, 1340, y, 40, colour, 700, 'right')
          c.fillStyle = 'rgba(255,255,255,.12)'
          c.fillRect(60, y + 40, 1280, 2)
        })
      }),
    [],
  )
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh castShadow>
        <boxGeometry args={[0.34, 0.25, 0.01]} />
        <meshStandardMaterial color="#1b1d20" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position-z={0.0056}>
        <planeGeometry args={[0.322, 0.23]} />
        <meshStandardMaterial map={screen} emissiveMap={screen} emissive="#fff" emissiveIntensity={0.85} roughness={0.25} />
      </mesh>
    </group>
  )
}
