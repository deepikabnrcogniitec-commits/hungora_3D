/** The Hungora mark, in the units of its original drawing (358 274 544 584). */
export const MARK_GOLD = [
  'M394 289H484a30 30 0 0 1 30 30V822a30 30 0 0 1-30 30H394a30 30 0 0 1-30-30V319a30 30 0 0 1 30-30Z',
  'M500 547H865a30 30 0 0 1 30 30V822a30 30 0 0 1-30 30H779a30 30 0 0 1-30-30V663a6 6 0 0 0-6-6H500Z',
  'M783 550V468H812V550Z',
]
export const MARK_RED = 'M787 471A97 97 0 1 1 809 471V436q0-4 4-7a43 53 0 1 0-30 0q4 3 4 7Z'

/** Prints the mark on a card or menu, `h` tall with its top left corner at x, y. */
export function printMark(c: CanvasRenderingContext2D, x: number, y: number, h: number, letter = '#0c2f4e') {
  const s = h / 584
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.translate(-358, -274)
  c.fillStyle = letter
  MARK_GOLD.forEach((d) => c.fill(new Path2D(d)))
  c.fillStyle = '#cd302b'
  c.fill(new Path2D(MARK_RED), 'evenodd')
  c.restore()
}
