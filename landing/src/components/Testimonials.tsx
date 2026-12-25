import Sheet, { Head } from './Sheet'
import { useStaggerReveal } from '../hooks/useReveal'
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

const initials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

/** What diners say, all in view at once. */
export default function Testimonials() {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.08 })
  return (
    <Sheet tint className="voices">
      <Head label="Loved by diners">
        Real tables. <span className="soft">Real speed.</span>
      </Head>
      <div className="voices__all" ref={ref}>
        {testimonials.map((t) => (
          <figure key={t.name}>
            <span className="voices__stars" role="img" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, i) => (
                <IconStar key={i} size={17} />
              ))}
            </span>
            <blockquote>{t.quote}</blockquote>
            <figcaption>
              <span className="voices__face" aria-hidden="true">
                {initials(t.name)}
              </span>
              <span>
                <strong>{t.name}</strong>
                <span>{t.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Sheet>
  )
}
