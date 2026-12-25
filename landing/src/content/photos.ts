/** The website's own photographs, by the id they have on Unsplash. */
export const unsplash = (id: string, w: number, h?: number, crop = '') =>
  `https://images.unsplash.com/${id}?w=${w}${h ? `&h=${h}` : ''}&q=74&auto=format&fit=crop${crop && `&crop=${crop}`}`

const at = (id: string) => unsplash(`photo-${id}`, 1100, 825, 'entropy')

/** Food and dining photographs that lead the reading sections. */
export const photos = {
  plating: at('1414235077428-338989a2e8c0'),
  chef: at('1577219491135-ce391730fb2c'),
  flames: at('1600565193348-f74bd3c7ccdf'),
  host: at('1581299894007-aaa50297cf16'),
  diningRoom: at('1517248135467-4c7edcad34c4'),
  brasserie: at('1552566626-52f8b828add9'),
  cafe: at('1555396273-367ea4eb4db5'),
  terrace: at('1559339352-11d035aa65de'),
  fromAbove: at('1559329007-40df8a9345d8'),
  platters: at('1504674900247-0877df9cc836'),
  spread: at('1600891964599-f61ba0e24092'),
  sharing: at('1466978913421-dad2ebd01d17'),
  friends: at('1528605248644-14dd04022da1'),
  dinner: unsplash('photo-1592861956120-e524fc739696', 2000, 1200, 'entropy'),
  syrup: at('1567620905732-2d1ec7ab7445'),
  sizzler: at('1567188040759-fb8a883dc6d8'),
  curry: at('1565557623262-b51c2513a641'),
  samosa: at('1601050690597-df0568f70950'),
  steak: at('1600891964092-4316c288032e'),
  ribs: at('1544025162-d76694265947'),
  paying: at('1556742049-0cfed4f6a45d'),
}
