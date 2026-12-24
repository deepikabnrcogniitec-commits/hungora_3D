import { useMemo } from 'react'
import { Model } from './Batch'
import { PHONE, phone } from '../models/objects'
import { drawCard } from '../core/textures'

const W = 390
const H = 830

/** Rounded-rectangle helper for the drawn phone screens. */
function panel(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

/** The Hungora booking screen shown in the site's app section. */
function bookingScreen(c: CanvasRenderingContext2D) {
  const text = (s: string, x: number, y: number, size: number, colour: string, weight = 500, align: CanvasTextAlign = 'left') => {
    c.font = `${weight} ${size}px Catamaran, system-ui, sans-serif`
    c.fillStyle = colour
    c.textAlign = align
    c.fillText(s, x, y)
  }
  c.scale(2, 2)
  panel(c, 0, 0, W, H, 46, '#0c2f4e')
  text('HUNGORA', 28, 88, 27, '#f9a91b', 800)
  text('Chennai', W - 28, 87, 17, '#c7d5e2', 500, 'right')
  panel(c, 22, 116, W - 44, 246, 26, '#123f66')
  const g = c.createLinearGradient(0, 116, 0, 362)
  g.addColorStop(0, '#d98f3e')
  g.addColorStop(0.55, '#7a3d1d')
  g.addColorStop(1, '#1b2a3c')
  c.fillStyle = g
  c.beginPath()
  c.roundRect(22, 116, W - 44, 246, 26)
  c.fill()
  text('Tonight', 44, 292, 16, '#ffd596', 600)
  text('The Brass Table', 44, 322, 28, '#ffffff', 700)
  text('4.8  Modern Indian', 44, 346, 16, '#e7dccb')
  ;['7:00', '8:00', '8:30', '9:00'].forEach((t, i) => {
    const x = 22 + i * 88
    panel(c, x, 388, 80, 48, 24, i === 1 ? '#f9a91b' : '#1b4268')
    text(t, x + 40, 419, 18, i === 1 ? '#0c2f4e' : '#dbe6f0', 700, 'center')
  })
  text('Guests', 28, 496, 18, '#9fb4c7')
  text('2 people', W - 28, 496, 19, '#ffffff', 700, 'right')
  c.fillStyle = 'rgba(255,255,255,.12)'
  c.fillRect(28, 520, W - 56, 1)
  text('Best price applied', 28, 558, 18, '#9fb4c7')
  text('−25%', W - 28, 558, 19, '#7ddca9', 700, 'right')
  panel(c, 22, 606, W - 44, 68, 34, '#f9a91b')
  text('Reserve table', W / 2, 648, 21, '#0c2f4e', 800, 'center')
  panel(c, W / 2 - 60, H - 22, 120, 5, 3, 'rgba(255,255,255,.55)')
  panel(c, W / 2 - 46, 16, 92, 26, 13, '#04070b')
}

/** A phone showing the Hungora app, standing upright with its centre at the origin. */
export function PhoneModel() {
  const screen = useMemo(() => drawCard(W * 2, H * 2, bookingScreen), [])
  const { w, h, d } = PHONE
  return (
    <group>
      <Model parts={phone()} />
      <mesh position-z={d / 2 + 0.0012}>
        <planeGeometry args={[w - 0.005, h - 0.005]} />
        <meshStandardMaterial map={screen} emissiveMap={screen} emissive="#fff" emissiveIntensity={0.75} roughness={0.12} transparent />
      </mesh>
    </group>
  )
}
