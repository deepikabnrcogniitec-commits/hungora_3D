import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Model } from './Batch'
import { PHONE, phone, roundedRect } from '../models/objects'
import { APP_SCREENS, appScreenSrc, appStore, type AppScreen } from '../appScreens'
import { prefersReducedMotion } from '../core/quality'
import { ScreenGlass } from './ScreenGlass'

const dress = (t: THREE.Texture, sharp: number) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = sharp
  return t
}

/** A flat rounded panel whose picture fills it edge to edge. */
function panel(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 16)
  const pos = g.attributes.position
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
  return g
}

/**
 * The visitor's phone, running the Hungora app, upright with its centre at the origin. With no `screen` it follows
 * appStore and slides from one screen to the next, as the app does.
 */
export function PhoneModel({ screen }: { screen?: AppScreen }) {
  const sharp = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const invalid = useRef(true)
  const first = useTexture(appScreenSrc(screen ?? 'home'))
  const { w, h, d, r, bezel } = PHONE
  const glass = useMemo(() => panel(w - bezel * 2, h - bezel * 2, r - bezel), [w, h, r, bezel])
  const island = useMemo(() => new THREE.ShapeGeometry(roundedRect(0.0225, 0.0066, 0.0033), 12), [])
  const slide = useMemo(() => ({ uNext: { value: first }, uSlide: { value: 0 } }), [first])

  // Lit from within, under a sheet of glass that still catches the room's lamps.
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: dress(first, sharp), emissiveIntensity: 1, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.04, envMapIntensity: 0.55 })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, slide)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNext;\nuniform float uSlide;').replace(
        '#include <emissivemap_fragment>',
        `vec2 hgUv = vec2(vEmissiveMapUv.x + uSlide, vEmissiveMapUv.y);
         vec2 hgOld = vec2(vEmissiveMapUv.x + uSlide * 0.3, vEmissiveMapUv.y);
         vec3 hgA = texture2D(emissiveMap, hgOld).rgb * (1.0 - uSlide * 0.45);
         vec3 hgB = texture2D(uNext, vec2(hgUv.x - 1.0, hgUv.y)).rgb;
         totalEmissiveRadiance *= hgUv.x > 1.0 ? hgB : hgA;`,
      )
    }
    return m
  }, [first, sharp, slide])
  useEffect(() => () => material.dispose(), [material])

  // The other screens arrive after the page is up.
  useEffect(() => {
    if (screen) return
    const loader = new THREE.TextureLoader()
    const loaded = new Map<AppScreen, THREE.Texture>([['home', first]])
    let alive = true
    let target: AppScreen = 'home'
    const show = () => {
      const want = appStore.get().screen
      const t = loaded.get(want)
      if (!t || want === target) return
      if (slide.uSlide.value > 0) material.emissiveMap = slide.uNext.value
      target = want
      slide.uNext.value = t
      slide.uSlide.value = prefersReducedMotion() ? 1 : 0.0001
      invalid.current = true
    }
    const wait = window.setTimeout(() => {
      APP_SCREENS.slice(1).forEach((name) =>
        loader.load(appScreenSrc(name), (t) => {
          if (!alive) return t.dispose()
          loaded.set(name, dress(t, sharp))
          show()
        }),
      )
    }, 1200)
    const id = window.setInterval(show, 80)
    return () => {
      alive = false
      window.clearTimeout(wait)
      window.clearInterval(id)
      loaded.forEach((t, name) => name !== 'home' && t.dispose())
    }
  }, [screen, first, material, sharp, slide])

  // Up close, the browser draws the screen itself so that small text stays sharp.
  const host = useThree((s) => s.gl.domElement.parentElement)
  const body = useRef<THREE.Group>(null)
  const sharpGlass = useRef<ScreenGlass | null>(null)
  useEffect(() => {
    if (!host || screen) return
    const g = (sharpGlass.current = new ScreenGlass(host))
    return () => {
      g.dispose()
      sharpGlass.current = null
    }
  }, [host, screen])
  // after the camera rig has moved, before the frame is drawn
  useFrame(({ camera, size }) => {
    if (!body.current || !sharpGlass.current) return
    camera.updateMatrixWorld()
    sharpGlass.current.update(body.current, camera, size, appStore.get().screen)
  })

  const time = useRef(0)
  useFrame((_, dt) => {
    if (slide.uSlide.value <= 0) return
    if (invalid.current) {
      invalid.current = false
      time.current = slide.uSlide.value >= 1 ? 1 : 0
    }
    time.current = Math.min(1, time.current + dt / 0.55)
    slide.uSlide.value = Math.max(0.0001, 1 - Math.pow(1 - time.current, 3))
    if (time.current >= 1) {
      material.emissiveMap = slide.uNext.value
      slide.uSlide.value = 0
    }
  })

  return (
    <group ref={body}>
      <Model parts={phone()} />
      <mesh geometry={glass} material={material} position-z={d / 2 + 0.00022} />
      <mesh geometry={island} position={[0, h / 2 - bezel - 0.0066, d / 2 + 0.00034]}>
        <meshStandardMaterial color="#020304" roughness={0.25} />
      </mesh>
    </group>
  )
}
