import { useEffect, useState } from 'react'
import { useRevealSelf, useStaggerReveal } from '../hooks/useReveal'
import PartnerForm from './PartnerForm'
import { IconArrowRight, IconCalendar, IconFork, IconReceipt, IconStar, IconTag, IconUsers } from './Icons'
import './PartnerWithUs.css'

const cafe = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&q=74&auto=format&fit=crop'

const steps = [
  ['Apply', 'Tell us about your restaurant — it takes a few minutes.'],
  ['Set up', 'Add your menu, tables and the offers you want to run.'],
  ['Go live', 'Guests start booking. You watch it happen in real time.'],
]

const tools = [
  {
    icon: IconCalendar,
    title: 'Live bookings',
    highlight: 'real-time updates',
    body: 'Accept or decline requests, then mark guests seated and completed. Every step notifies the guest automatically.',
    img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop',
  },
  {
    icon: IconUsers,
    title: 'Table management',
    highlight: 'floor control',
    body: 'Set up floors, capacities and time slots for every branch, and see availability in real time.',
    img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop',
  },
  {
    icon: IconFork,
    title: 'Menu & pricing',
    highlight: 'full control',
    body: 'Update dishes, prices and availability whenever you like. Guests always see your real menu price.',
    img: 'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=600&h=400&fit=crop',
  },
  {
    icon: IconTag,
    title: 'Offers you control',
    highlight: 'your discounts',
    body: 'Create percentage, flat or BOGO offers with limits, valid days and funding split.',
    img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop',
  },
  {
    icon: IconStar,
    title: 'Reviews',
    highlight: 'verified feedback',
    body: 'Guests are asked to review after their meal, so you hear real feedback from verified diners.',
    img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop',
  },
  {
    icon: IconReceipt,
    title: 'Reports & settlements',
    highlight: 'transparent earnings',
    body: 'Every completed visit becomes a locked invoice with a full discount and commission breakup.',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
  },
]

export default function PartnerWithUs() {
  const cardRef = useRevealSelf<HTMLDivElement>()
  const toolsRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.07 })
  const [formOpen, setFormOpen] = useState(false)

  // /grow-with-hungora#apply opens the form straight away, so other pages and emails can link to it.
  useEffect(() => {
    if (window.location.hash === '#apply') setFormOpen(true)
  }, [])

  return (
    <section id="partner" className="section band partner">
      <div className="partner__card" ref={cardRef}>
        <div className="partner__copy">
          <span className="eyebrow partner__eyebrow">Grow With HUNGORA</span>
          <h2>
            More guests at your tables. <span>Full control of your restaurant.</span>
          </h2>
          <p>
            Join the restaurants already filling their tables through Hungora. A fair, low-commission model, more
            visibility, and you stay in charge of your pricing, brand and guest experience.
          </p>

          <ol className="partner__steps">
            {steps.map(([title, body], i) => (
              <li key={title}>
                <span className="partner__step-num mono">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{title}</strong>
                  <span>{body}</span>
                </div>
              </li>
            ))}
          </ol>

          <button type="button" className="btn btn-primary partner__cta" onClick={() => setFormOpen(true)}>
            Become a partner <IconArrowRight size={16} />
          </button>
        </div>

        <div className="partner__media">
          <img
            src={cafe}
            alt="A busy restaurant floor with guests seated at wooden tables"
            loading="lazy"
            decoding="async"
            width={1000}
            height={1000}
          />
          <span className="partner__chip mono">
            <IconCalendar size={14} /> New booking confirmed
          </span>
        </div>
      </div>

      <div className="partner__timeline" ref={toolsRef}>
        {tools.map(({ icon: Icon, title, highlight, body, img }, i) => (
          <div className={`partner__row ${i % 2 === 1 ? 'partner__row--reverse' : ''}`} key={title}>
            <div className="partner__content">
              <span className="partner__num">{String(i + 1).padStart(2, '0')}</span>
              <div className="partner__icon">
                <Icon size={24} />
              </div>
              <h3>{title}</h3>
              <span className="partner__highlight">{highlight}</span>
              <p>{body}</p>
            </div>
            <div className="partner__image">
              <div className="partner__image-wrap">
                <img src={img} alt={title} loading="lazy" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <PartnerForm open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  )
}
