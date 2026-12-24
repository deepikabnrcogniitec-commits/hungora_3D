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

export type StepItem = { title: string; highlight?: string; body: string }

/** A run of sections, one for each step or feature, that the camera visits in turn. */
export function Tour({ name, items, numbered = false, start = 'left' }: { name: string; items: StepItem[]; numbered?: boolean; start?: 'left' | 'right' }) {
  return (
    <>
      {items.map((s, i) => (
        <Room key={s.title} shot={`${name}-${i + 1}`} className="room--tour" side={(i % 2 === 0) === (start === 'left') ? 'left' : 'right'}>
          {numbered && <span className="step-no">{i + 1}</span>}
          <h3 className="tour__title">{s.title}</h3>
          {s.highlight && <span className="note">{s.highlight[0].toUpperCase() + s.highlight.slice(1)}</span>}
          <p className="lead">{s.body}</p>
        </Room>
      ))}
    </>
  )
}
