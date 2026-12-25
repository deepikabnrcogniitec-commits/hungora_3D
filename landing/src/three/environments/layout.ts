import type { At } from '../components/Batch'

/** The restaurant's floor plan, in metres. The terrace faces the city (−z); the hall is behind it (+z). */
export const TERRACE = { x: 9, front: -4, back: 4 }
export const HALL = { x: 8, front: 4, back: 18, height: 4.2 }

export const terraceTables: [number, number][] = [[0.6, -1.5], [-3.9, -1.7], [4.9, -1.9], [-6.9, 1.2], [5.4, 1.7]]
export const hallTables: [number, number][] = [[-3.7, 6.6], [3.7, 6.6], [-3.7, 14.4], [3.7, 14.4], [4.9, 10.5], [-5.1, 10.6]]
export const CHEF: [number, number] = [0, 10.4]
export const CHEF_RADIUS = 0.95
export const TABLE_Y = 0.75

/** Chairs around a round or square table, all facing its centre. */
export function seats([x, z]: [number, number], count: number, distance: number, start = 0): At[] {
  return Array.from({ length: count }, (_, i) => {
    const a = start + (i / count) * Math.PI * 2
    return [x + Math.sin(a) * distance, 0, z + Math.cos(a) * distance, a + Math.PI]
  })
}

/** Place settings to match `seats`, on the table top. */
export function settings([x, z]: [number, number], count: number, distance: number, start = 0): At[] {
  return Array.from({ length: count }, (_, i) => {
    const a = start + (i / count) * Math.PI * 2
    return [x + Math.sin(a) * distance, TABLE_Y + 0.001, z + Math.cos(a) * distance, a]
  })
}
