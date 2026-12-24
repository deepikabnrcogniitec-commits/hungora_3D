import type { ReactNode } from 'react'
import Navbar from '../components/Navbar'
import TabBar from '../components/TabBar'
import Footer from '../components/Footer'
import Stage, { Opening, type StageProps } from './Stage'

/** Every page: the 3D stage, the navigation, the page's own sections and the footer. */
export default function Page({ onHome = false, tabs = true, stage, children }: { onHome?: boolean; tabs?: boolean; stage: StageProps; children: ReactNode }) {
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
      {tabs && <TabBar onHome={onHome} />}
    </>
  )
}
