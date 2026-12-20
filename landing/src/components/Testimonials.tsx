import { useStaggerReveal } from '../hooks/useReveal'
import { IconStar } from './Icons'
import './Testimonials.css'

const testimonials = [
  {
    quote: 'We used to wait 15 minutes just to get the check split right. Now the whole table pays in under a minute.',
    name: 'Priya Nair',
    role: 'Regular diner · T. Nagar',
  },
  {
    quote: 'Booked on my commute, table was ready the second we walked in. The hold feature is the whole game.',
    name: 'Rohan Kumar',
    role: 'Software Engineer · Anna Nagar',
  },
  {
    quote: 'Offers stack automatically so I never miss a discount. It feels like the app is doing the math for me.',
    name: 'Ananya Iyer',
    role: 'Food blogger · Velachery',
  },
  {
    quote: 'Finally an app that understands Indian dining. Split bills, reservations, discounts — all in one place.',
    name: 'Karthik Rajan',
    role: 'Business Owner · Adyar',
  },
  {
    quote: 'My family dinners are stress-free now. Book, eat, pay — no waiting for the waiter to bring the bill.',
    name: 'Meera Suresh',
    role: 'Working Professional · Mylapore',
  },
  {
    quote: 'The real-time offers are amazing. Saved ₹500 on my anniversary dinner without hunting for coupons.',
    name: 'Arun Prakash',
    role: 'Tech Lead · OMR',
  },
]

const initials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

export default function Testimonials() {
  const grid = useStaggerReveal<HTMLDivElement>({ stagger: 0.1 })

  return (
    <section className="section band testimonials">
      <div className="display-head">
        <span className="display-tag">Loved by diners</span>
        <h2 className="display-title">
          Real tables.
          <span className="display-title-accent">Real speed.</span>
        </h2>
        <span className="display-rule" aria-hidden="true" />
      </div>

      <div className="testimonials__track">
        <div className="testimonials__grid" ref={grid}>
          {[...testimonials, ...testimonials].map((t, idx) => (
            <figure className="tcard" key={`${t.name}-${idx}`}>
              <div className="tcard__stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconStar key={i} size={14} />
                ))}
              </div>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <span className="tcard__avatar mono">{initials(t.name)}</span>
                <span className="tcard__who">
                  <strong>{t.name}</strong>
                  <span className="mono">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
