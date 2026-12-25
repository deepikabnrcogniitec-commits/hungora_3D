import type { ReactNode } from 'react'
import { useStaggerReveal } from '../hooks/useReveal'

type RoomProps = {
  id?: string
  /** name the camera uses to find this section */
  shot?: string
  side?: 'left' | 'right' | 'wide'
  className?: string
  children: ReactNode
}

/** A section whose words sit directly on the 3D scene, on the side the camera leaves free. */
export default function Room({ id, shot, side = 'left', className = '', children }: RoomProps) {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.09 })
  return (
    <section id={id} data-shot={shot} className={`room room--${side} ${className}`}>
      <div className="room__col" ref={ref}>
        {children}
      </div>
    </section>
  )
}
