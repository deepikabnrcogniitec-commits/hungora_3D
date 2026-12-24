import { createStore } from './core/store'
import type { Table } from '../api/restaurants'

/** The table plan: what the backend says about each table, and which one the guest has chosen. */
export const seatingStore = createStore<{ tables: Table[]; guests: number; selected: string; hover: string }>({ tables: [], guests: 2, selected: '', hover: '' })

export type TableState = 'free' | 'booked' | 'small'
/** Availability is always the backend's answer. The page only adds whether the party fits. */
export const tableState = (t: Table, guests: number): TableState => (!t.isAvailable ? 'booked' : t.capacity < guests ? 'small' : 'free')

export type Placed = { table: Table; x: number; z: number; r: number; scale: number }

const radius = (seats: number) => (seats <= 2 ? 0.4 : seats <= 4 ? 0.55 : seats <= 6 ? 0.75 : 0.95)

function grid(list: Table[], [x0, x1]: [number, number], [z0, z1]: [number, number]): Placed[] {
  if (!list.length) return []
  const w = x1 - x0
  const d = z1 - z0
  const cols = Math.min(list.length, Math.max(1, Math.round(Math.sqrt((list.length * w) / d))))
  const rows = Math.ceil(list.length / cols)
  const scale = Math.min(1, Math.min(w / cols, d / rows) / 2.35)
  return list.map((table, i) => {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, list.length - row * cols)
    return { table, r: radius(table.capacity), scale, x: x0 + (w * ((i % cols) + 0.5)) / inRow, z: z0 + (d * (row + 0.5)) / rows }
  })
}

/**
 * Sets the restaurant's tables out in the room. The backend stores each table's area and whether it is by the window,
 * not exact coordinates, so the arrangement inside an area is an illustration. The page says so.
 */
export function layoutTables(tables: Table[]): Placed[] {
  const byWindow = (a: Table, b: Table) => Number(b.position === 'window') - Number(a.position === 'window') || a.number - b.number
  const area = (...types: string[]) => tables.filter((t) => types.includes(t.type)).sort(byWindow)
  const side = area('booth', 'private')
  return [
    ...grid(area('outdoor'), [-6.6, 6.6], [-2.9, 2.6]),
    ...grid(tables.filter((t) => !['outdoor', 'booth', 'private', 'bar'].includes(t.type)).sort(byWindow), [-4.3, 4.3], [5.2, 14]),
    ...grid(side.filter((_, i) => i % 2 === 0), [-7, -4.7], [5.4, 14]),
    ...grid(side.filter((_, i) => i % 2 === 1), [4.7, 7], [5.4, 14]),
    ...grid(area('bar'), [-4.6, 4.6], [14, 16.1]),
  ]
}
