import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { getQuality } from '../core/quality'

/** Lens and film finish. Only mounted on devices that can afford it. */
export default function Effects() {
  const { rich } = getQuality()
  return (
    <EffectComposer multisampling={rich ? 4 : 2} enableNormalPass={false}>
      {rich ? <N8AO halfRes aoRadius={0.45} distanceFalloff={0.6} intensity={2.4} quality="medium" color="#04070c" /> : <></>}
      <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={0.3} intensity={0.42} radius={0.68} />
      <Vignette offset={0.26} darkness={0.56} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
