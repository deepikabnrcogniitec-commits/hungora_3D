import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { At } from './Batch'
import { dishGeometry } from '../models/dishes'
import { spec, type DishName } from '../../content/dishes'
import { unsplash } from '../../content/photos'
import { getQuality, prefersReducedMotion } from '../core/quality'

const loader = new THREE.TextureLoader()
loader.setCrossOrigin('anonymous')
const dummy = new THREE.Object3D()

/** One plate of food, copied to any number of places. It stays off the table until its photograph has arrived. */
function Dish({ name, at, delay }: { name: DishName; at: At[]; delay?: number }) {
  const { tier } = getQuality()
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = dishGeometry(name, tier === 'high' ? 1 : tier === 'mid' ? 0.7 : 0.45)
  const material = useMemo(() => {
    // starts with a blank picture so the material is built once, before the photograph is here
    const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    blank.colorSpace = THREE.SRGBColorSpace
    blank.needsUpdate = true
    return new THREE.MeshPhysicalMaterial({ color: '#d2cbc4', map: blank, bumpMap: blank, bumpScale: 1.1, roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.32, envMapIntensity: 0.7 })
  }, [])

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

  // being served: the plate comes down onto the table once its photograph is here
  const landing = useRef(delay === undefined || prefersReducedMotion() ? 1 : 0)
  const wait = useRef(delay ?? 0)
  useFrame((_, dt) => {
    const mesh = ref.current
    if (!mesh?.visible || landing.current >= 1) return
    const step = Math.min(dt, 0.05)
    if ((wait.current -= step) > 0) return void mesh.position.set(0, -10, 0)
    landing.current = Math.min(1, landing.current + step / 0.95)
    const k = Math.pow(1 - landing.current, 3)
    mesh.position.set(k * 0.12, k * 0.55, -k * 0.3)
  })

  useEffect(() => {
    let live = true
    let mine: THREE.Texture | null = null
    const d = spec(name)
    const [cx] = d.centre
    const across = typeof d.edge === 'number' ? d.edge : typeof d.edge[0] === 'number' ? (d.edge as [number, number])[0] : cx
    const width = Math.round(((tier === 'high' ? 820 : tier === 'mid' ? 640 : 400) * d.size[0]) / (across * 2))
    loader.load(
      unsplash(d.photo, width),
      (t) => {
        if (!live) return t.dispose()
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        mine = t
        material.map = material.bumpMap = t
        if (ref.current) ref.current.visible = true
      },
      undefined,
      () => {},
    )
    return () => {
      live = false
      mine?.dispose()
    }
  }, [name, material, tier])

  return <instancedMesh ref={ref} args={[geo, material, at.length]} visible={false} castShadow receiveShadow dispose={null} />
}

export type Served = [name: DishName, ...at: At]

/** Sets out any mix of dishes, with one draw call for each kind. */
export function Dishes({ items, serve = false }: { items: Served[]; serve?: boolean }) {
  const kinds = useMemo(() => {
    const by = new Map<DishName, At[]>()
    for (const [name, ...at] of items) by.set(name, [...(by.get(name) ?? []), at as At])
    return [...by]
  }, [items])
  return (
    <>
      {kinds.map(([name, at], i) => (
        <Dish key={name} name={name} at={at} delay={serve ? 0.5 + i * 0.16 : undefined} />
      ))}
    </>
  )
}

/** The lid over the main dish. It rises out of the picture a moment after the plates are down. */
export function Reveal({ children, after = 2.3 }: { children: ReactNode; after?: number }) {
  const ref = useRef<THREE.Group>(null)
  const t = useRef(prefersReducedMotion() ? 99 : 0)
  useFrame((_, dt) => {
    const lid = ref.current
    if (!lid || !lid.visible) return
    t.current += Math.min(dt, 0.05)
    const k = Math.max(0, Math.min(1, (t.current - after) / 2.2))
    const up = k * k * (3 - 2 * k)
    lid.position.set(-up * 0.5, up * 2.4, -up * 0.3)
    lid.rotation.z = up * 0.7
    lid.visible = k < 1
  })
  return <group ref={ref}>{children}</group>
}

const steam = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { t: { value: 0 } },
  vertexShader: `
    varying vec2 vUv; varying float vSeed;
    void main() {
      vUv = uv;
      vec4 at = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      vSeed = fract(at.x * 7.13 + at.z * 3.71) * 40.0;
      float s = length(instanceMatrix[0].xyz);
      vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
      gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + right * position.x * s + vec3(0.0, (position.y + 0.5) * s * 1.7, 0.0), 1.0);
    }`,
  fragmentShader: `
    uniform float t; varying vec2 vUv; varying float vSeed;
    float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      vec2 p = vec2((vUv.x - 0.5) * 3.0, vUv.y * 2.4 - t * 0.42) + vSeed;
      p.x += (n(p * 0.9 + t * 0.1) - 0.5) * 1.3;
      float d = n(p * 1.4) * 0.6 + n(p * 3.1) * 0.4;
      float edge = smoothstep(0.5, 0.12, abs(vUv.x - 0.5) * (1.35 - vUv.y * 0.35)) * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
      gl_FragColor = vec4(vec3(1.0, 0.94, 0.86), smoothstep(0.42, 0.95, d) * edge * 0.24);
    }`,
})

/** Steam curling up from hot food. */
export function Steam({ at }: { at: At[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const calm = useMemo(prefersReducedMotion, [])
  useLayoutEffect(() => {
    at.forEach(([x, y, z, , s = 1], i) => ref.current!.setMatrixAt(i, dummy.matrix.compose(dummy.position.set(x, y, z), dummy.quaternion.identity(), dummy.scale.setScalar(s * 0.3))))
    ref.current!.instanceMatrix.needsUpdate = true
  }, [at])
  useFrame(({ clock }) => {
    if (!calm) steam.uniforms.t.value = clock.elapsedTime
  })
  return (
    <instancedMesh ref={ref} args={[undefined, steam, at.length]} frustumCulled={false} renderOrder={4} dispose={null}>
      <planeGeometry args={[1, 1]} />
    </instancedMesh>
  )
}
