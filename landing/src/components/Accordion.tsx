import { useState, type ReactNode } from 'react'
import { IconMinus, IconPlus } from './Icons'

/** Questions that open one at a time. The first starts open. */
export default function Accordion({ id, items }: { id: string; items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="faq">
      {items.map((f, i) => {
        const isOpen = open === i
        return (
          <div className="faq__item" key={f.q}>
            <button type="button" className="faq__q" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
              <span>{f.q}</span>
              {isOpen ? <IconMinus size={18} /> : <IconPlus size={18} />}
            </button>
            <div className="faq__a" id={`${id}-${i}`} role="region" aria-label={f.q} hidden={!isOpen}>
              <p>{f.a}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
