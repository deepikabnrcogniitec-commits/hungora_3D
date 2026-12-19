import { useRef } from 'react'
import { useRevealSelf } from '../hooks/useReveal'
import { IconArrowRight } from './Icons'
import Marquee from './Marquee'
import './RestaurantShowcase.css'

const U = (id: string) => `https://images.unsplash.com/${id}?w=560&q=72&auto=format&fit=crop`

/** Cuisine categories shown in the carousel (no individual restaurants, ratings or locations). */
const cuisines = [
  { name: 'South Indian Meals', tagline: 'Authentic flavours of South India.', img: 'photo-1625398407796-82650a8c135f' },
  { name: 'Chettinad Cuisine', tagline: 'Bold, aromatic flavours from Karaikudi.', img: 'photo-1657196118354-f25f29fe636d' },
  { name: 'Biryani', tagline: 'Slow-cooked, fragrant and richly layered.', img: 'photo-1691171047312-d809eccef46d' },
  { name: 'North Indian Cuisine', tagline: 'Creamy curries and tandoor classics.', img: 'photo-1631452180519-c014fe946bc7' },
  { name: 'Chinese Cuisine', tagline: 'Wok-tossed favourites and dim sum.', img: 'photo-1563245372-f21724e3856d' },
  { name: 'Italian Cuisine', tagline: 'Wood-fired pizzas and fresh pasta.', img: 'photo-1565299624946-b28f40a0ae38' },
  { name: 'Japanese Cuisine', tagline: 'Fresh sushi and delicate flavours.', img: 'photo-1553621042-f6e147245754' },
  { name: 'Continental Cuisine', tagline: 'Classic grills and European plates.', img: 'photo-1600891964092-4316c288032e' },
]

export default function RestaurantShowcase() {
  const trackRef = useRef<HTMLDivElement>(null)
  const headRef = useRevealSelf<HTMLDivElement>()

  const scrollBy = (dir: 1 | -1) => trackRef.current?.scrollBy({ left: dir * 344, behavior: 'smooth' })

  return (
    <section id="restaurants" className="section band restaurants">
      <div className="restaurants__head" ref={headRef}>
        <div className="display-head" style={{ marginBottom: 0 }}>
          <span className="display-tag">Restaurant showcase</span>
          <h2 className="display-title">
            Thousands of tables,
            <span className="display-title-accent">one app.</span>
          </h2>
          <span className="display-rule" aria-hidden="true" />
          <p className="display-lead">Live offers refresh through the day — book while the discount lasts.</p>
        </div>
        <div className="restaurants__arrows">
          <button onClick={() => scrollBy(-1)} aria-label="Scroll left">
            <IconArrowRight size={16} className="restaurants__arrow--left" />
          </button>
          <button onClick={() => scrollBy(1)} aria-label="Scroll right">
            <IconArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="restaurants__marquee">
        <Marquee />
      </div>

      <div className="restaurants__track" ref={trackRef}>
        {cuisines.map((c) => (
          <article className="rcard panel ticks" key={c.name}>
            <div className="rcard__media">
              <img src={U(c.img)} alt={c.name} loading="lazy" decoding="async" />
            </div>
            <div className="rcard__body">
              <h3 className="rcard__title">{c.name}</h3>
              <p className="rcard__tagline">{c.tagline}</p>
              <a href="#download" className="rcard__cta">
                Explore restaurants <IconArrowRight size={13} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
