import * as THREE from 'three'
import * as tex from './textures'

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p)
const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p)

/** Clear glass that keeps its highlights and edges without the cost of a transmission pass. */
function glass(colour: string, opacity: number, shine = 1) {
  const m = phys({ color: colour, roughness: 0.03, metalness: 0, transparent: true, opacity, depthWrite: false, specularIntensity: shine, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float hgSpec = max(max(totalSpecular.r, totalSpecular.g), totalSpecular.b);
       float hgEdge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
       diffuseColor.a = clamp(diffuseColor.a + hgSpec * 0.9 + hgEdge * 0.22, 0.0, 1.0);
       #include <opaque_fragment>`,
    )
  }
  return m
}

const repeat = (t: THREE.Texture, x: number, y = x) => {
  const c = t.clone()
  c.repeat.set(x, y)
  c.needsUpdate = true
  return c
}

const emissive = (colour: string, intensity: number) => std({ color: '#000', emissive: colour, emissiveIntensity: intensity, roughness: 1 })

/** The shared material library. Every object in every scene draws from this one palette. */
const makers = {
  marble: () => phys({ map: tex.marble(), roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.12 }),
  tablewood: () => phys({ map: tex.walnut(), bumpMap: tex.walnut(), bumpScale: 0.5, color: '#d3d6c4', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  walnut: () => std({ color: '#e2e2d4', map: tex.walnut(), bumpMap: tex.walnut(), bumpScale: 0.6, roughness: 0.46 }),
  darkwood: () => std({ map: tex.walnut(), color: '#8d776a', roughness: 0.6 }),
  stone: () => std({ map: repeat(tex.stone(), 4.5, 2), bumpMap: repeat(tex.stone(), 4.5, 2), bumpScale: 0.5, roughness: 0.32, metalness: 0.04 }),
  hallfloor: () => std({ map: repeat(tex.planks(), 13, 5), roughness: 0.42, color: '#d2cdbd' }),
  barmarble: () => phys({ map: repeat(tex.marble(), 9, 0.8), roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.12 }),
  planter: () => std({ color: '#7d6a58', bumpMap: tex.plaster(), bumpScale: 1.4, roughness: 0.82 }),
  plaster: () => std({ color: '#b98a5c', bumpMap: repeat(tex.plaster(), 3), bumpScale: 1.6, roughness: 0.93 }),
  ceiling: () => std({ color: '#4a3526', roughness: 1 }),
  cloth: () => std({ color: '#efe8dc', bumpMap: repeat(tex.linen(), 3), bumpScale: 0.5, roughness: 0.92, side: THREE.DoubleSide }),
  napkin: () => std({ color: '#17395a', bumpMap: repeat(tex.linen(), 2), bumpScale: 0.6, roughness: 0.95 }),
  rope: () => std({ color: '#4a3c32', roughness: 0.88 }),
  cushion: () => std({ color: '#cfc5b6', bumpMap: repeat(tex.linen(), 2), bumpScale: 1.6, roughness: 0.96, side: THREE.DoubleSide }),
  velvet: () => phys({ color: '#17426f', roughness: 0.78, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color('#5f9be0'), side: THREE.DoubleSide }),
  brass: () => std({ color: '#d6a95e', metalness: 1, roughness: 0.27, envMapIntensity: 1.5 }),
  bronze: () => std({ color: '#735839', metalness: 0.95, roughness: 0.36, envMapIntensity: 1.5 }),
  steel: () => std({ color: '#e4d9c9', metalness: 1, roughness: 0.34, envMapIntensity: 1.6 }),
  titanium: () => std({ color: '#b9c7d6', metalness: 0.9, roughness: 0.42, envMapIntensity: 1.8 }),
  gloss: () => phys({ color: '#05070a', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  logogold: () => std({ color: '#f9a91b', metalness: 0.55, roughness: 0.34, emissive: '#f9a91b', emissiveIntensity: 0.22, envMapIntensity: 1.3 }),
  logored: () => std({ color: '#d8322b', metalness: 0.2, roughness: 0.32, emissive: '#cd302b', emissiveIntensity: 0.3 }),
  black: () => std({ color: '#15171a', metalness: 0.4, roughness: 0.5 }),
  porcelain: () => phys({ color: '#f1ece3', roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
  slate: () => std({ color: '#23262a', bumpMap: tex.plaster(), bumpScale: 0.5, roughness: 0.42 }),
  glass: () => glass('#eef6ff', 0.06),
  pane: () => glass('#9fc0dd', 0.04, 0.25),
  water: () => glass('#dcebf5', 0.16),
  tile: () => phys({ map: repeat(tex.tiles(), 11, 1.75), bumpMap: repeat(tex.tiles(), 11, 1.75), bumpScale: 1.2, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.12 }),
  fire: () => std({ color: '#000', emissiveMap: tex.fire(), emissive: '#ffffff', emissiveIntensity: 2.2, roughness: 1 }),
  candle: () => std({ color: '#fff1d6', emissive: '#ff9a3c', emissiveIntensity: 0.75, roughness: 0.7 }),
  flame: () => emissive('#ffb45a', 9),
  bulb: () => emissive('#ffd09a', 5),
  strip: () => emissive('#ffa04a', 3.2),
  leaf: () => std({ color: '#ffffff', roughness: 0.62, side: THREE.DoubleSide }),
  petal: () => std({ color: '#fbf6ea', roughness: 0.8, side: THREE.DoubleSide }),
  soil: () => std({ color: '#1c140e', roughness: 1 }),
  // food
  rice: () => phys({ color: '#ffffff', roughness: 0.42, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
  idli: () => std({ color: '#f6f1e6', bumpMap: tex.crumb(), bumpScale: 1.2, roughness: 0.86 }),
  vada: () => std({ color: '#a7581d', bumpMap: tex.crumb(), bumpScale: 4, roughness: 0.6 }),
  dosa: () => phys({ map: tex.dosa(), bumpMap: tex.dosa(), bumpScale: 0.8, roughness: 0.42, clearcoat: 0.25, side: THREE.DoubleSide }),
  leafplate: () => phys({ map: tex.bananaLeaf(), roughness: 0.34, clearcoat: 0.35, side: THREE.DoubleSide }),
  sambar: () => phys({ color: '#b3500f', roughness: 0.16, clearcoat: 1, bumpMap: tex.crumb(), bumpScale: 1.4 }),
  chutney: () => std({ color: '#eee7cf', roughness: 0.55, bumpMap: tex.crumb(), bumpScale: 2 }),
  redchutney: () => phys({ color: '#a8250f', roughness: 0.3, clearcoat: 0.6, bumpMap: tex.crumb(), bumpScale: 2.4 }),
  greens: () => std({ color: '#3f7a25', roughness: 0.6, bumpMap: tex.crumb(), bumpScale: 2 }),
  carrot: () => std({ color: '#d9691a', roughness: 0.5 }),
  onion: () => phys({ color: '#7b2f1c', roughness: 0.4, clearcoat: 0.4 }),
  foam: () => std({ color: '#d9ab78', roughness: 0.95, bumpMap: tex.crumb(), bumpScale: 1.6 }),
  copper: () => std({ color: '#b8623a', metalness: 1, roughness: 0.3, envMapIntensity: 1.5 }),
} satisfies Record<string, () => THREE.Material>

export type MatKey = keyof typeof makers

const cache = new Map<MatKey, THREE.Material>()
export function mat(key: MatKey): THREE.Material {
  let m = cache.get(key)
  if (!m) cache.set(key, (m = makers[key]()))
  return m
}
