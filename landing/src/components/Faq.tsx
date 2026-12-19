import { useState, type ReactNode } from 'react'
import { useRevealSelf, useStaggerReveal } from '../hooks/useReveal'
import { IconMinus, IconPlus } from './Icons'
import './Faq.css'

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: 'What is HUNGORA?',
    a: 'HUNGORA is a smarter dining platform for restaurant discovery, table reservations, dine-in and digital bill payment. It makes eating out more transparent, affordable and rewarding for diners and restaurants alike.',
  },
  {
    q: 'How does HUNGORA work?',
    a: (
      <>
        Discover restaurants in the app, reserve a table in a few taps, then enjoy your meal and settle the bill from
        your phone. Eligible restaurant, platform and bank offers are applied automatically.{' '}
        <a href="/how-it-works">See how it works</a>.
      </>
    ),
  },
  {
    q: 'How can I reserve a table?',
    a: 'Open the HUNGORA app, choose a restaurant, pick your date, time and number of guests, and confirm. Your table is held while you complete the booking, and you are notified as soon as the restaurant confirms it.',
  },
  {
    q: 'How can I discover restaurants?',
    a: 'Browse curated restaurants in the app and filter by cuisine, location, ambiance, dietary preference and live offers to find the right place for any occasion.',
  },
  {
    q: 'How can restaurant owners partner with HUNGORA?',
    a: (
      <>
        Apply on our <a href="/grow-with-hungora">Grow With HUNGORA</a> page or{' '}
        <a href="/business#demo">book a free demo</a>. Our partnerships team will contact you, help set up your menu,
        tables and offers, and get you live.
      </>
    ),
  },
  {
    q: "How does HUNGORA's commission model work?",
    a: (
      <>
        Commission is charged only on the eligible transaction value, after deducting discounts your restaurant funds.
        Offers funded by HUNGORA or its banking partners are absorbed by HUNGORA and never reduce your earnings, and
        every invoice shows a clear, itemised breakdown. <a href="/business#earnings">Learn more</a>.
      </>
    ),
  },
  {
    q: 'How can I contact support?',
    a: (
      <>
        Visit our <a href="/contact">Contact</a> page or email{' '}
        <a href="mailto:admin@hungora.com">admin@hungora.com</a>. We reply within one business day.
      </>
    ),
  },
]

/** Home page FAQ: a simple accordion in the same style as the Business page FAQ. */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const headRef = useRevealSelf<HTMLDivElement>()
  const listRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.05 })

  return (
    <section id="faq" className="section band faq">
      <div className="display-head" ref={headRef}>
        <span className="display-tag">FAQs</span>
        <h2 className="display-title">
          Questions?
          <span className="display-title-accent">We&rsquo;ve got answers.</span>
        </h2>
        <span className="display-rule" aria-hidden="true" />
      </div>

      <div className="faq__list" ref={listRef}>
        {faqs.map((f, i) => {
          const isOpen = open === i
          return (
            <div className={`faq__item panel ${isOpen ? 'is-open' : ''}`} key={f.q}>
              <button
                type="button"
                className="faq__q"
                aria-expanded={isOpen}
                aria-controls={`home-faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{f.q}</span>
                {isOpen ? <IconMinus size={18} /> : <IconPlus size={18} />}
              </button>
              <div className="faq__a" id={`home-faq-${i}`} role="region" hidden={!isOpen}>
                <p>{f.a}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
