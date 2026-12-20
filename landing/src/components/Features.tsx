import { useStaggerReveal } from '../hooks/useReveal'
import { IconBolt, IconCalendar, IconReceipt, IconShield, IconTag, IconWallet } from './Icons'
import './Features.css'

const features = [
  {
    icon: IconCalendar,
    title: 'Instant table holds',
    highlight: '5-minute lock',
    body: 'Reserve a table and we lock it for 5 minutes while payment confirms — you never lose a booking to a slow queue.',
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop',
  },
  {
    icon: IconTag,
    title: 'Smart offer stacking',
    highlight: 'best price always',
    body: 'Restaurant, platform, and bank-funded discounts are calculated automatically so you always land the best price.',
    img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop',
  },
  {
    icon: IconReceipt,
    title: 'Split any way',
    highlight: 'flexible payments',
    body: 'Even split, by item, or custom shares — everyone at the table pays their part in one tap.',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
  },
  {
    icon: IconWallet,
    title: 'Hungora Wallet',
    highlight: 'instant refunds',
    body: 'Top up once, pay everywhere. Refunds on cancelled bookings land back instantly.',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
  },
  {
    icon: IconBolt,
    title: 'Real-time everything',
    highlight: 'live updates',
    body: 'Live booking status, offer approvals, and payment confirmations the second they happen.',
    img: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&h=400&fit=crop',
  },
  {
    icon: IconShield,
    title: 'Bank-grade security',
    highlight: 'razorpay powered',
    body: 'Payments run on Razorpay with end-to-end encryption. Card details never touch our servers.',
    img: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&h=400&fit=crop',
  },
]

export default function Features() {
  const ref = useStaggerReveal<HTMLDivElement>({ stagger: 0.1 })

  return (
    <section id="features" className="section band features">
      <div className="display-head">
        <span className="display-tag">Platform Features</span>
        <h2 className="display-title">
          Everything a table needs,
          <span className="display-title-accent">built in.</span>
        </h2>
        <span className="display-rule" aria-hidden="true" />
        <p className="display-lead">One platform for the entire dine-in journey — from booking to settlement.</p>
      </div>

      <div className="features__timeline" ref={ref}>
        {features.map(({ icon: Icon, title, highlight, body, img }, i) => (
          <div className={`features__row ${i % 2 === 1 ? 'features__row--reverse' : ''}`} key={title}>
            <div className="features__content">
              <span className="features__num">{String(i + 1).padStart(2, '0')}</span>
              <div className="features__icon">
                <Icon size={24} />
              </div>
              <h3>{title}</h3>
              <span className="features__highlight">{highlight}</span>
              <p>{body}</p>
            </div>
            <div className="features__image">
              <div className="features__image-wrap">
                <img src={img} alt={title} loading="lazy" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
