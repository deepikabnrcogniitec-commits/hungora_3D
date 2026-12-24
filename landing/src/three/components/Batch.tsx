import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Part } from '../core/geometry'
import { mat } from '../core/materials'

/** Where a copy goes: x, y, z, turn around y (radians), scale. */
export type At = [x: number, y: number, z: number, turn?: number, scale?: number]

const dummy = new THREE.Object3D()

/** Draws any number of copies of a model, with one draw call for each material it uses. */
export function Batch({ parts, at, cast = true, receive = true }: { parts: Part[]; at: At[]; cast?: boolean; receive?: boolean }) {
  return (
    <group dispose={null}>
      {parts.map((p) => (
        <Copies key={p.mat} part={p} at={at} cast={cast} receive={receive} />
      ))}
    </group>
  )
}

const seeThrough = new Set(['glass', 'pane', 'water', 'bulb', 'flame', 'strip', 'niche'])

function Copies({ part, at, cast, receive }: { part: Part; at: At[]; cast: boolean; receive: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const solid = !seeThrough.has(part.mat)

  useLayoutEffect(() => {
    const mesh = ref.current!
    at.forEach(([x, y, z, turn = 0, scale = 1], i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.set(0, turn, 0)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [at])

  return (
    <instancedMesh key={at.length} ref={ref} args={[part.geo, mat(part.mat), at.length]} castShadow={cast && solid} receiveShadow={receive && solid} />
  )
}

/** A single copy that a parent group can move freely. */
export function Model({ parts, cast = true }: { parts: Part[]; cast?: boolean }) {
  return (
    <group dispose={null}>
      {parts.map((p) => (
        <mesh key={p.mat} geometry={p.geo} material={mat(p.mat)} castShadow={cast && !seeThrough.has(p.mat)} receiveShadow />
      ))}
    </group>
  )
}

export type Scattered = { p: THREE.Vector3; r: THREE.Euler; s: THREE.Vector3; c: THREE.Color }

/** Scatters thousands of tiny coloured copies: leaves, rice grains, herbs. */
export function Scatter({ part, make, cast = false }: { part: Part; make: () => Scattered[]; cast?: boolean }) {
  const items = useMemo(make, []) // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!
    items.forEach((it, i) => {
      dummy.position.copy(it.p)
      dummy.rotation.copy(it.r)
      dummy.scale.copy(it.s)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, it.c)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[part.geo, mat(part.mat), items.length]} castShadow={cast} receiveShadow dispose={null} />
}
