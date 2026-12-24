import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { MatKey } from './materials'

/** A model is a short list of parts: one merged geometry for each material it uses. */
export type Part = { geo: THREE.BufferGeometry; mat: MatKey }
type Placement = { p?: [number, number, number]; r?: [number, number, number]; s?: number | [number, number, number] }

const m4 = new THREE.Matrix4()
const quat = new THREE.Quaternion()
const euler = new THREE.Euler()

export function place(geo: THREE.BufferGeometry, { p = [0, 0, 0], r = [0, 0, 0], s = 1 }: Placement) {
  const g = geo.clone()
  const scale = typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)
  g.applyMatrix4(m4.compose(new THREE.Vector3(...p), quat.setFromEuler(euler.set(...r)), scale))
  return g
}

/** Collects pieces while a model is being built, then merges them by material. */
export class Builder {
  private pieces = new Map<MatKey, THREE.BufferGeometry[]>()

  add(mat: MatKey, geo: THREE.BufferGeometry, at: Placement = {}) {
    let g = place(geo, at)
    if (g.index) g = g.toNonIndexed()
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
    const list = this.pieces.get(mat) ?? []
    list.push(g)
    this.pieces.set(mat, list)
    return this
  }

  /** Adds every part of another model, moved into place. */
  use(parts: Part[], at: Placement = {}) {
    parts.forEach((part) => this.add(part.mat, part.geo, at))
    return this
  }

  build(): Part[] {
    return [...this.pieces].map(([mat, list]) => ({ mat, geo: mergeGeometries(list)! }))
  }
}

export const lathe = (points: [number, number][], segments = 48) =>
  new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.00001), y)), segments)

export const box = (w: number, h: number, d: number, radius = 0) =>
  radius ? new RoundedBoxGeometry(w, h, d, 3, radius) : new THREE.BoxGeometry(w, h, d)

export const cyl = (top: number, bottom: number, h: number, seg = 20) => new THREE.CylinderGeometry(top, bottom, h, seg)

/** A surface sampled from a function of u and v, each 0..1. */
export function surface(nu: number, nv: number, at: (u: number, v: number) => [number, number, number], uv?: (u: number, v: number) => [number, number]) {
  const pos: number[] = []
  const uvs: number[] = []
  const index: number[] = []
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu
      const v = j / nv
      pos.push(...at(u, v))
      uvs.push(...(uv ? uv(u, v) : ([u, v] as [number, number])))
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i
      const b = a + 1
      const c = a + nu + 1
      const d = c + 1
      index.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/** Builds a model the first time it is used and shares it afterwards. */
export function model(make: () => Part[]) {
  let parts: Part[] | undefined
  return () => (parts ??= make())
}
