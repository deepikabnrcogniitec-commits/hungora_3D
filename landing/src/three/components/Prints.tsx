import { useEffect, useState } from 'react'
import * as THREE from 'three'

const loader = new THREE.TextureLoader()
loader.setCrossOrigin('anonymous')

/** Loads a picture for use inside a scene. Returns null until it arrives, and stays null if it never does. */
export function usePicture(url: string | undefined) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    setTexture(null)
    if (!url) return
    let live = true
    let mine: THREE.Texture | null = null
    loader.load(
      url,
      (t) => {
        if (!live) return t.dispose()
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        mine = t
        setTexture(t)
      },
      undefined,
      () => {},
    )
    return () => {
      live = false
      mine?.dispose()
    }
  }, [url])
  return texture
}

/** Crops a texture to fill a frame, like CSS object-fit: cover. */
export function cover(t: THREE.Texture, frame: number) {
  const img = t.image as { width: number; height: number }
  const ratio = img.width / img.height
  if (ratio > frame) {
    t.repeat.set(frame / ratio, 1)
    t.offset.set((1 - frame / ratio) / 2, 0)
  } else {
    t.repeat.set(1, ratio / frame)
    t.offset.set(0, (1 - ratio / frame) / 2)
  }
  return t
}

/** A framed photograph, lit from above like the ones on a restaurant wall. */
export function FramedPrint({ url, w, h, glow = 0.75 }: { url?: string; w: number; h: number; glow?: number }) {
  const picture = usePicture(url)
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[w + 0.07, h + 0.07, 0.045]} />
        <meshStandardMaterial color="#8a6034" metalness={0.95} roughness={0.36} />
      </mesh>
      <mesh position-z={0.0235}>
        <planeGeometry args={[w, h]} />
        {picture ? (
          <meshStandardMaterial key="photo" map={cover(picture, w / h)} emissiveMap={picture} emissive="#ffffff" emissiveIntensity={glow} roughness={0.55} />
        ) : (
          <meshStandardMaterial key="blank" color="#1a2634" roughness={0.9} />
        )}
      </mesh>
    </group>
  )
}
