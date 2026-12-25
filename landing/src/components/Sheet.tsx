import type { ReactNode } from 'react'
import { useStaggerReveal } from '../hooks/useReveal'
import { dishes, type DishName } from '../content/dishes'
import { unsplash } from '../content/photos'
import { appScreenSrc, type AppScreen } from '../three/appScreens'

export const two = (n: number) => String(n).padStart(2, '0')

type SheetProps = { id?: string; tint?: boolean; className?: string; children: ReactNode }

/** A bright, solid page for anything that has to be read. It slides over the 3D restaurant. */
export default function Sheet({ id, tint = false, className = '', children }: SheetProps) {
  return (
    <section id={id} className={`sheet paper ${tint ? 'sheet--tint' : ''} ${className}`}>
      <div className="sheet__in">{children}</div>
    </section>
  )
}

/** The heading of a sheet. */
export function Head({ label, level: H = 'h2', children, lead }: { label?: string; level?: 'h1' | 'h2'; children: ReactNode; lead?: ReactNode }) {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.08 })
  return (
    <div className="sheet__head" ref={ref}>
      {label && <span className="label">{label}</span>}
      <H>{children}</H>
      {lead && <p className="lead">{lead}</p>}
    </div>
  )
}

type Round = Exclude<DishName, 'dosa' | 'meals' | 'steak'>

/** One dish cut out of its photograph, seen from above. It arrives as if it were being set down on the table. */
export function Plate({ dish, className = '' }: { dish: Round; className?: string }) {
  const { photo, size, centre, edge } = dishes[dish]
  const across = edge * 2
  return (
    <span className={`plate ${className}`} aria-hidden="true">
      <span>
        <img
          src={unsplash(photo, Math.round((size[0] / across) * 460))}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            width: `${(size[0] / across) * 100}%`,
            left: `${(-(centre[0] - edge) / across) * 100}%`,
            top: `${(-(centre[1] - edge) / across) * 100}%`,
          }}
        />
      </span>
    </span>
  )
}

type Icon = (p: { size?: number }) => ReactNode

/** What sits on the corner of the photo has to belong to the point: a dish, the app's own screen, or a plain sign. */
export type RowItem = { title: string; label?: string; highlight?: string; body?: string; img: string; alt?: string; extra?: ReactNode; dish?: Round; app?: AppScreen; sign?: Icon; inset?: { src: string; alt: string }; chip?: ReactNode }

function Corner({ item }: { item: RowItem }) {
  if (item.inset) return <img className="row__inset" src={item.inset.src} alt={item.inset.alt} loading="lazy" decoding="async" width={210} height={210} />
  if (item.app) return <img className="row__app" src={appScreenSrc(item.app)} alt="" loading="lazy" decoding="async" width={975} height={2110} />
  if (item.sign) return <span className="row__sign" aria-hidden="true"><item.sign size={44} /></span>
  return item.dish ? <Plate dish={item.dish} className="row__plate" /> : null
}

function Row({ item, i, numbered, flip }: { item: RowItem; i: number; numbered: boolean; flip: boolean }) {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.12 })
  return (
    <article className={`row ${flip ? 'row--flip' : ''} ${item.app ? 'row--app' : ''}`} ref={ref}>
      <div className="row__photo">
        <img src={item.img} alt={item.alt ?? item.title} loading="lazy" decoding="async" width={1100} height={825} />
        {item.chip && <span className="row__chip">{item.chip}</span>}
        <Corner item={item} />
      </div>
      <div className="row__words">
        {numbered && <span className="step-no">{two(i + 1)}</span>}
        {item.label && <span className="note">{item.label}</span>}
        <h3>{item.title}</h3>
        {item.highlight && <span className="note">{item.highlight}</span>}
        {item.body && <p className="lead">{item.body}</p>}
        {item.extra}
      </div>
    </article>
  )
}

/** Steps or features explained one at a time: a large photograph, something that shows the point, and a few clear words. */
export function Rows({ items, numbered = true, start = 0 }: { items: RowItem[]; numbered?: boolean; start?: number }) {
  return (
    <div className="rowset">
      {items.map((item, i) => (
        <Row key={item.title} item={item} i={i} numbered={numbered} flip={(i + start) % 2 === 1} />
      ))}
    </div>
  )
}

/** Short points side by side. */
export function Columns({ items, numbered = false }: { items: { title: string; body: string }[]; numbered?: boolean }) {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.07 })
  return (
    <div className="columns" ref={ref}>
      {items.map(({ title, body }, i) => (
        <div key={title}>
          {numbered && <span className="step-no">{two(i + 1)}</span>}
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      ))}
    </div>
  )
}
