import { useStaggerReveal, useRevealSelf } from '../hooks/useReveal'
import { IconArrowRight, IconEye, IconCompass, IconFork, IconHandshake, IconCheck } from './Icons'
import banner from '../assets/banner.png'
import './About.css'

const values = [
  ['Transparency', 'The menu price you see is the price you pay.'],
  ['Customer first', "Every decision starts with what's best for the diner."],
  ['Fair partnership', 'Low, honest commission — we grow when you grow.'],
  ['Innovation', 'The whole dining journey, quietly simplified.'],
  ['Trust', 'Relationships that outlast a single reservation.'],
  ['Excellence', 'An exceptional experience, every booking.'],
]

const dinerBenefits = [
  'Pay the real menu price — no inflation, no hidden fees',
  'Authentic, restaurant-backed offers on every booking',
  'One of the lowest overall dining costs in India',
]

const partnerBenefits = [
  'A fair, low-commission model that protects your margins',
  'More visibility, more reservations, more footfall',
  'Full control of your pricing, brand and guest experience',
]

export default function About() {
  const introRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.15 })
  const promiseRef = useRevealSelf<HTMLDivElement>()
  const splitRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.12 })
  const valuesRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.05 })
  const vmHeadRef = useRevealSelf<HTMLDivElement>()
  const vmRef = useStaggerReveal<HTMLDivElement>({ stagger: 0.12 })

  return (
    <>
      <section id="about" className="section band about">
        <div className="about__intro" ref={introRef}>
          <div className="about__intro-copy">
            <span className="display-tag">About Hungora</span>
            <h2 className="display-title">
              Trust in every reservation.
              <span className="display-title-accent">Value in every meal.</span>
            </h2>
            <span className="display-rule" aria-hidden="true" />
            <p className="display-lead">
              India&rsquo;s next-generation platform for restaurant discovery, reservations, dine-in and digital
              payment — built to make eating out more transparent, affordable and rewarding for everyone at the table.
            </p>
          </div>
          <div className="about__intro-art">
            <img src={banner} alt="Hungora app showing a reserved table, held timer and split bill" loading="lazy" />
          </div>
        </div>
      </section>

      <section id="promise" className="section band promise">
        <div className="display-head promise__head" ref={promiseRef}>
          <span className="display-tag">Brand promise</span>
          <h2 className="display-title">
            <span className="promise__line">Hospitality and technology,</span>
            <span className="display-title-accent">on the same side.</span>
          </h2>
          <span className="display-rule" aria-hidden="true" />
          <p className="display-lead">
            Fair to the diner, fair to the restaurant — every feature we build has to work for both sides of the
            table.
          </p>
        </div>

        {/* Editorial split layout */}
        <div className="about__editorial" ref={splitRef}>
          <article className="about__editorial-block">
            <div className="about__splash about__splash--1">
              <span className="about__splash-dot" />
            </div>
            <div className="about__editorial-header">
              <span className="about__editorial-num">01</span>
              <div className="about__editorial-label">
                <IconFork size={18} />
                <span>For diners</span>
              </div>
            </div>
            <div className="about__editorial-content">
              <h3>Dining made transparent</h3>
              <ul className="about__editorial-list">
                {dinerBenefits.map((item, i) => (
                  <li key={i}>
                    <IconCheck size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="about__editorial-block">
            <div className="about__splash about__splash--2">
              <span className="about__splash-dot" />
            </div>
            <div className="about__editorial-header">
              <span className="about__editorial-num">02</span>
              <div className="about__editorial-label">
                <IconHandshake size={18} />
                <span>For restaurant partners</span>
              </div>
            </div>
            <div className="about__editorial-content">
              <h3>Partnership, not commission</h3>
              <ul className="about__editorial-list">
                {partnerBenefits.map((item, i) => (
                  <li key={i}>
                    <IconCheck size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        {/* Values as horizontal flow */}
        <div className="about__values-section">
          <h3 className="about__values-title">Our values</h3>
          <div className="about__values" ref={valuesRef}>
            {values.map(([title, body], i) => (
              <div className="about__value" key={title}>
                <div className="about__value-glow" />
                <span className="about__value-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="about__value-content">
                  <h4>{title}</h4>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="vision" className="section band vision">
        <div className="display-head" ref={vmHeadRef}>
          <span className="display-tag">Vision &amp; mission</span>
          <h2 className="display-title">
            Where we&rsquo;re headed,
            <span className="display-title-accent">and how we get there.</span>
          </h2>
          <span className="display-rule" aria-hidden="true" />
        </div>

        {/* Editorial vision/mission layout */}
        <div className="about__vm-editorial" ref={vmRef}>
          <article className="about__vm-block">
            <div className="about__vm-eyebrow">
              <IconEye size={18} />
              <span>Our Vision</span>
            </div>
            <p className="about__vm-statement">
              To become India&rsquo;s most trusted digital dining ecosystem — one that enriches every dining experience and empowers every restaurant.
            </p>
          </article>

          <article className="about__vm-block">
            <div className="about__vm-eyebrow">
              <IconCompass size={18} />
              <span>Our Mission</span>
            </div>
            <p className="about__vm-statement">
              To connect people with exceptional restaurants through seamless technology, trusted partnerships and authentic experiences.
            </p>
          </article>
        </div>
      </section>
    </>
  )
}
