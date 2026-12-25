/**
 * Real dishes. Each one is a photograph of food, taken from above and already used on the Hungora website, wrapped
 * over a relief of the same plate: every idli, bowl and dumpling in the picture is raised where it sits.
 * Positions are in the photo's own units: `size` is the whole picture, everything else is measured inside it.
 */
export type Relief =
  | { dome: [x: number, y: number, r: number, h: number] }
  /** a bowl with a rim: `full` is how high the food inside sits, 0..1 */
  | { cup: [x: number, y: number, r: number, h: number, full?: number] }
  /** a tapering roll from a to b */
  | { roll: [ax: number, ay: number, ar: number, bx: number, by: number, br: number, h: number] }

export type DishSpec = {
  photo: string
  size: [number, number]
  centre: [number, number]
  /** a circle's radius, an ellipse's two radii, or the corners of any other outline */
  edge: number | [number, number] | [number, number][]
  /** metres from the centre to the edge, along x */
  reach: number
  /** plate rim height and depth of the well, in metres */
  rim: number
  relief: Relief[]
  hot?: boolean
}

const domes = (r: number, h: number, at: [number, number][]): Relief[] => at.map(([x, y]) => ({ dome: [x, y, r, h] }))
const cups = (r: number, h: number, full: number, at: [number, number][]): Relief[] => at.map(([x, y]) => ({ cup: [x, y, r, h, full] }))

export const dishes = {
  paniyaram: {
    photo: 'photo-1657196118354-f25f29fe636d', size: [420, 420], centre: [210, 211], edge: 187, reach: 0.14, rim: 0.013,
    relief: [...domes(47, 0.026, [[156, 93], [267, 100], [343, 177], [315, 308], [205, 334], [118, 283], [93, 179]]), { cup: [217, 213, 74, 0.018, 0.75] }],
  },
  idli: {
    photo: 'photo-1741376509166-cbd74b608f5a', size: [630, 420], centre: [252, 213], edge: 181, reach: 0.145, rim: 0.024,
    relief: domes(50, 0.021, [[214, 326], [258, 297], [298, 271], [349, 238]]),
  },
  thali: {
    photo: 'photo-1742281257687-092746ad6021', size: [560, 420], centre: [195, 181], edge: 161, reach: 0.17, rim: 0.014,
    relief: cups(43, 0.018, 0.72, [[111, 88], [194, 68], [253, 124], [316, 182], [276, 262], [187, 286], [105, 258], [111, 172], [210, 200]]),
  },
  paneer: {
    photo: 'photo-1691171047462-66025ecd5efc', size: [297, 420], centre: [143, 296], edge: 111, reach: 0.135, rim: 0.03, hot: true,
    relief: [{ dome: [143, 292, 112, 0.05] }, ...domes(17, 0.05, [[122, 258], [158, 262], [124, 286], [180, 308], [125, 325], [155, 290]])],
  },
  curdrice: {
    photo: 'photo-1633383718081-22ac93e3db65', size: [549, 420], centre: [276, 206], edge: 122, reach: 0.13, rim: 0.03,
    relief: [{ dome: [276, 206, 112, 0.04] }],
  },
  podi: {
    photo: 'photo-1736239093796-68c998a84b96', size: [630, 420], centre: [311, 225], edge: 170, reach: 0.15, rim: 0.012,
    relief: [{ dome: [282, 212, 80, 0.018] }, { dome: [357, 238, 84, 0.026] }, { cup: [319, 86, 43, 0.016, 0.85] }, { dome: [272, 140, 50, 0.012] }],
  },
  grill: {
    photo: 'photo-1504674900247-0877df9cc836', size: [630, 420], centre: [320, 269], edge: 121, reach: 0.145, rim: 0.018, hot: true,
    relief: [{ dome: [285, 260, 58, 0.03] }, { dome: [338, 292, 60, 0.032] }, { dome: [385, 215, 66, 0.03] }],
  },
  steak: {
    photo: 'photo-1600891964092-4316c288032e', size: [630, 420], centre: [326, 213], edge: [292, 196], reach: 0.2, rim: 0.012, hot: true,
    relief: [
      { roll: [255, 372, 50, 430, 280, 58, 0.034] }, { roll: [430, 280, 58, 500, 155, 62, 0.036] },
      { dome: [230, 200, 140, 0.035] }, { dome: [330, 120, 110, 0.03] }, { dome: [150, 260, 70, 0.02] },
    ],
  },
  dosa: {
    photo: 'photo-1743517894265-c86ab035adef', size: [566, 420], centre: [290, 212], reach: 0.24, rim: 0.01,
    edge: [[14, 70], [36, 44], [395, 44], [432, 8], [470, 4], [492, 44], [526, 48], [541, 74], [541, 352], [520, 378], [36, 378], [14, 350]],
    relief: [{ roll: [58, 262, 6, 470, 190, 165, 0.046] }, { cup: [83, 92, 42, 0.018, 0.75] }, { dome: [228, 112, 46, 0.012] }],
  },
  meals: {
    photo: 'photo-1625398407796-82650a8c135f', size: [420, 420], centre: [215, 255], reach: 0.23, rim: 0.002,
    edge: [[16, 236], [18, 172], [60, 128], [130, 112], [250, 94], [350, 84], [366, 104], [382, 160], [398, 236], [405, 246], [398, 330], [396, 408], [330, 404], [240, 388], [150, 372], [60, 345], [16, 318], [12, 290], [24, 262]],
    relief: [{ dome: [250, 290, 80, 0.036] }, { dome: [130, 217, 56, 0.02] }, { cup: [105, 330, 35, 0.018, 0.75] }, ...domes(38, 0.016, [[168, 145], [250, 150], [320, 138]]), { dome: [62, 268, 30, 0.018] }],
  },
} satisfies Record<string, DishSpec>

export type DishName = keyof typeof dishes
export const spec = (n: DishName): DishSpec => dishes[n]

