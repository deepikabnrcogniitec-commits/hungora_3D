import { useStaggerReveal } from '../hooks/useReveal'
import { IconCalendar, IconCompass, IconSparkle, IconClock, IconWallet, IconStar } from './Icons'
import './HowItWorks.css'

const steps = [
  {
    icon: IconCompass,
    num: '01',
    title: 'Discover restaurants',
    highlight: 'curated selection',
    desc: 'Browse through a handpicked selection of top-tier restaurants, hidden gems, and local favorites.',
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop',
  },
  {
    icon: IconCalendar,
    num: '02',
    title: 'Book your table',
    highlight: 'instant booking',
    desc: 'Secure your preferred table in a few taps — no calls, no waiting. Choose time, seats, and occasion.',
    img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop',
  },
  {
    icon: IconClock,
    num: '03',
    title: 'Hold your spot',
    highlight: 'reserved for you',
    desc: 'Your table is held for you. Arrive on time and walk straight in — no queues, no hassle.',
    img: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&h=400&fit=crop',
  },
  {
    icon: IconSparkle,
    num: '04',
    title: 'Enjoy your meal',
    highlight: 'unforgettable experience',
    desc: 'Step into an exceptional dining experience with your table ready and waiting.',
    img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop',
  },
  {
    icon: IconWallet,
    num: '05',
    title: 'Pay seamlessly',
    highlight: 'best price locked',
    desc: 'Split bills, pay digitally, and unlock the best price with automatic discounts applied.',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
  },
  {
    icon: IconStar,
    num: '06',
    title: 'Earn rewards',
    highlight: 'exclusive benefits',
    desc: 'Collect points, unlock exclusive offers, and get rewarded for every reservation.',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop',
  },
]

export default function HowItWorks() {
  const stepsRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.15 })

  return (
    <section id="how-it-works" className="section band how">
      <div className="display-head">
        <span className="display-tag">How it works</span>
        <h2 className="display-title">
          Your dining journey,
          <span className="display-title-accent">simplified.</span>
        </h2>
        <span className="display-rule" aria-hidden="true" />
        <p className="display-lead">From discovery to rewards — every step designed for you.</p>
      </div>

      {/* Timeline */}
      <div className="how__timeline" ref={stepsRef}>

        {steps.map(({ icon: Icon, num, title, highlight, desc, img }, i) => (
          <div className={`how__row ${i % 2 === 1 ? 'how__row--reverse' : ''}`} key={num}>
            {/* Content side */}
            <div className="how__content">
              <div className="how__content-inner">
                <span className="how__num">{num}</span>
                <div className="how__icon">
                  <Icon size={24} />
                </div>
                <h3>{title}</h3>
                <p className="how__highlight">{highlight}</p>
                <p className="how__desc">{desc}</p>
              </div>
            </div>

            {/* Image side */}
            <div className="how__image">
              <div className="how__image-wrap">
                <img src={img} alt={title} loading="lazy" />
                <div className="how__image-overlay" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
