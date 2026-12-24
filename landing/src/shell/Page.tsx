import type { ReactNode } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Stage, { Opening, type StageProps } from './Stage'

/** Every page: the 3D stage, the navigation, the page's own sections and the footer. */
export default function Page({ onHome = false, stage, children }: { onHome?: boolean; stage: StageProps; children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Opening />
      <Stage {...stage} />
      <Navbar onHome={onHome} />
      <main id="main">{children}</main>
      <Footer onHome={onHome} />
    </>
  )
}
