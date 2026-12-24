import { useState } from 'react'
import Room from './Room'
import { IconStar } from './Icons'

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

/** One diner speaks at a time, set large; the names underneath switch between them. */
export default function Testimonials() {
  const [active, setActive] = useState(0)
  const t = testimonials[active]

  return (
    <Room shot="testimonials" className="voices">
      <span className="label">Loved by diners</span>
      <h2>
        Real tables. <span className="soft">Real speed.</span>
      </h2>
      <figure className="voices__one" key={t.name} aria-live="polite">
        <span className="voices__stars" role="img" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }, (_, i) => (
            <IconStar key={i} size={17} />
          ))}
        </span>
        <blockquote>{t.quote}</blockquote>
        <figcaption>
          <strong>{t.name}</strong>
          <span>{t.role}</span>
        </figcaption>
      </figure>
      <div className="voices__names" role="group" aria-label="Choose a diner">
        {testimonials.map((p, i) => (
          <button type="button" key={p.name} aria-pressed={i === active} onClick={() => setActive(i)}>
            {p.name}
          </button>
        ))}
      </div>
    </Room>
  )
}
