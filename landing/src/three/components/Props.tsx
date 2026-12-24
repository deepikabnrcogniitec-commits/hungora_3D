import { useMemo } from 'react'
import { Batch, Model, type At } from './Batch'
import { PhoneModel } from './PhoneModel'
import { drawCard } from '../core/textures'
import { bell, billFolder, coin, hourglass, padlock, pin, takeawayBag, wallet } from '../models/objects'
import { cloche } from '../models/food'
import { tentCard } from '../models/tableware'

export type PropName = 'phone' | 'hourglass' | 'bill' | 'split' | 'coins' | 'bell' | 'padlock' | 'wallet' | 'bag' | 'pin' | 'cloche' | 'offer' | 'reserved' | 'menu' | 'stars'

const stack = (x: number, z: number, n: number): At[] => Array.from({ length: n }, (_, i) => [x + Math.sin(i * 2.4) * 0.0012, i * 0.0045, z + Math.cos(i * 1.7) * 0.0012, i])

const cards: Record<string, { big: string; small?: string }> = {
  offer: { big: '25%', small: 'off tonight' },
  reserved: { big: 'Reserved' },
  stars: { big: 'How was it?' },
}

/** A folded table card with words printed on its front face. */
function Card({ big, small }: { big: string; small?: string }) {
  const face = useMemo(
    () =>
      drawCard(400, 480, (c) => {
        c.fillStyle = '#f4ecdf'
        c.fillRect(0, 0, 400, 480)
        c.strokeStyle = '#a9813f'
        c.lineWidth = 3
        c.strokeRect(22, 22, 356, 436)
        c.fillStyle = '#0c2f4e'
        c.textAlign = 'center'
        c.font = `${big.length > 9 ? 62 : big.length > 4 ? 74 : 138}px Marcellus, Georgia, serif`
        c.fillText(big, 200, small ? 262 : 262)
        if (small) {
          c.font = '600 32px Catamaran, sans-serif'
          c.fillText(small, 200, 328)
        }
      }),
    [big, small],
  )
  return (
    <group>
      <Model parts={tentCard()} />
      <mesh position={[0, 0.0575, 0.0242]} rotation-x={-0.33}>
        <planeGeometry args={[0.098, 0.118]} />
        <meshStandardMaterial map={face} roughness={0.9} />
      </mesh>
    </group>
  )
}

/** The printed menu, leaning open on the counter. */
function MenuCard() {
  const face = useMemo(
    () =>
      drawCard(600, 840, (c) => {
        c.fillStyle = '#f4ecdf'
        c.fillRect(0, 0, 600, 840)
        c.strokeStyle = '#a9813f'
        c.lineWidth = 3
        c.strokeRect(26, 26, 548, 788)
        c.fillStyle = '#0c2f4e'
        c.textAlign = 'center'
        c.font = '62px Marcellus, Georgia, serif'
        c.fillText('Menu', 300, 128)
        const rows = [['Idli & filter coffee', '₹110'], ['Ghee roast dosa', '₹150'], ['Medu vada', '₹80'], ['Hyderabadi dum biryani', '₹380'], ['Banana leaf meals', '₹220'], ['Kerala sadya', '₹350'], ['Kuzhi paniyaram', '₹120'], ['Curd rice', '₹110']]
        rows.forEach(([n, p], i) => {
          c.font = '600 31px Catamaran, sans-serif'
          c.textAlign = 'left'
          c.fillText(n, 68, 226 + i * 72)
          c.textAlign = 'right'
          c.fillText(p, 532, 226 + i * 72)
        })
      }),
    [],
  )
  return (
    <group position={[0, 0.118, 0]} rotation-x={-0.24}>
      <mesh castShadow>
        <boxGeometry args={[0.18, 0.245, 0.006]} />
        <meshStandardMaterial color="#123452" roughness={0.6} />
      </mesh>
      <mesh position-z={0.0036}>
        <planeGeometry args={[0.168, 0.234]} />
        <meshStandardMaterial map={face} roughness={0.9} />
      </mesh>
    </group>
  )
}

/** Takeaway bag with the Hungora mark printed on both sides. */
function Bag() {
  const face = useMemo(
    () =>
      drawCard(512, 512, (c) => {
        c.scale(0.86, 0.86)
        c.translate(-358 + 25, -274 + 5)
        c.fillStyle = '#0c2f4e'
        c.beginPath()
        c.roundRect(364, 289, 150, 563, 30)
        c.fill()
        c.fill(new Path2D('M500 547H865a30 30 0 0 1 30 30V822a30 30 0 0 1-30 30H779a30 30 0 0 1-30-30V663a6 6 0 0 0-6-6H500Z'))
        c.fillRect(783, 468, 29, 82)
        c.fillStyle = '#cd302b'
        c.fill(new Path2D('M787 471A97 97 0 1 1 809 471V436q0-4 4-7a43 53 0 1 0-30 0q4 3 4 7Z'), 'evenodd')
      }),
    [],
  )
  return (
    <>
      <Model parts={takeawayBag()} />
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0.13, s * 0.0556]} rotation-y={s < 0 ? Math.PI : 0}>
          <planeGeometry args={[0.1, 0.1]} />
          <meshStandardMaterial map={face} transparent roughness={0.95} />
        </mesh>
      ))}
    </>
  )
}

function make(name: PropName) {
  switch (name) {
    case 'phone':
      return (
        <group position-y={0.085} rotation-x={-0.16}>
          <PhoneModel />
        </group>
      )
    case 'hourglass':
      return <Model parts={hourglass()} />
    case 'bill':
      return <Model parts={billFolder()} />
    case 'split':
      return (
        <>
          <Model parts={billFolder()} />
          <Batch parts={coin()} at={[...stack(0.12, 0.04, 9), ...stack(0.165, -0.02, 6), ...stack(0.12, -0.06, 3)]} />
        </>
      )
    case 'coins':
      return <Batch parts={coin()} at={[...stack(-0.055, 0, 7), ...stack(0, -0.02, 15), ...stack(0.05, 0.015, 24), [-0.02, 0, 0.05], [0.03, 0, 0.07]]} />
    case 'bell':
      return <Model parts={bell()} />
    case 'padlock':
      return <Model parts={padlock()} />
    case 'wallet':
      return <Model parts={wallet()} />
    case 'bag':
      return <Bag />
    case 'pin':
      return <Model parts={pin()} />
    case 'cloche':
      return <Model parts={cloche()} />
    case 'menu':
      return <MenuCard />
    default:
      return <Card {...cards[name]} />
  }
}

/** Any small object from the Hungora set, placed in the room. */
export function Prop({ name, at: [x, y, z, turn = 0, scale = 1] }: { name: PropName; at: At }) {
  return (
    <group position={[x, y, z]} rotation-y={turn} scale={scale}>
      {make(name)}
    </group>
  )
}
