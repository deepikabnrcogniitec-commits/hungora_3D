import { useEffect, useRef } from 'react'
import Room from './Room'
import { IconArrowRight } from './Icons'
import { cuisines } from '../content/cuisines'
import { cuisineStore } from '../three/cuisineStore'

const areas = ['T. Nagar', 'Anna Nagar', 'Adyar', 'Velachery', 'Nungambakkam', 'Mylapore', 'OMR', 'ECR', 'Guindy', 'Porur', 'Besant Nagar', 'Alwarpet']

/** Cuisine exploration: choosing a name turns the ring of framed dishes in the dining hall. */
export default function RestaurantShowcase() {
  const active = cuisineStore.use((s) => s.active)
  const probe = useRef<HTMLDivElement>(null)

  // The frames only come down from the ceiling while this section is on screen.
  useEffect(() => {
    const el = probe.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => cuisineStore.set({ shown: e.isIntersecting }), { rootMargin: '-25% 0px' })
    io.observe(el)
    return () => {
      io.disconnect()
      cuisineStore.set({ shown: false })
    }
  }, [])

  const c = cuisines[active]
  return (
    <div ref={probe}>
      <Room id="restaurants" className="cuisines">
        <span className="label">Restaurant showcase</span>
        <h2>
          Thousands of tables, <span className="soft">one app.</span>
        </h2>
        <p className="lead">Live offers refresh through the day — book while the discount lasts.</p>
        <ul className="cuisines__list">
          {cuisines.map((item, i) => (
            <li key={item.name}>
              <button type="button" aria-pressed={i === active} onClick={() => cuisineStore.set({ active: i })} onPointerEnter={(e) => e.pointerType === 'mouse' && cuisineStore.set({ active: i })}>
                {item.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="cuisines__now" aria-live="polite">
          <img src={c.image} alt={c.name} loading="lazy" width={72} height={72} />
          <div>
            <p>{c.tagline}</p>
            <a href={`/restaurants?cuisine=${encodeURIComponent(c.search)}`} className="link">
              Explore restaurants <IconArrowRight size={16} />
            </a>
          </div>
        </div>
        <p className="cuisines__areas">
          <strong>Now booking</strong> {areas.join(', ')}
        </p>
      </Room>
    </div>
  )
}
