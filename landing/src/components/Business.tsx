import { useState, type FormEvent } from 'react'
import Accordion from './Accordion'
import Room from './Room'
import Sheet, { Columns, Head, Plate, Rows, two, type RowItem } from './Sheet'
import { photos } from '../content/photos'
import { IconArrowRight, IconCalendar, IconCheck, IconReceipt, IconStar, IconTag, IconUsers } from './Icons'
import './Business.css'

/** Restaurant owners sign in to the owner panel, served by nginx at /owner/. */
const OWNER_LOGIN = '/owner/'
const DEMO_EMAIL = 'admin@hungora.com'

/* ---------------------------------------------------------------- top: the owner panel on the host stand */

/** The same sample evening that the tablet in the scene shows, for screen readers. */
const liveBookings = [
  { time: '7:30 PM', guest: 'Table for 4', table: 'T-06', status: 'Confirmed', tone: 'ok' },
  { time: '7:45 PM', guest: 'Anniversary · 2', table: 'T-11', status: 'Held · 4:12', tone: 'hold' },
  { time: '8:00 PM', guest: 'Table for 6', table: 'T-02', status: 'Seated', tone: 'seat' },
  { time: '8:15 PM', guest: 'Table for 3', table: 'T-09', status: 'Pending', tone: 'pend' },
]

function Top() {
  return (
    <Room shot="biz-top" className="page-top">
      <span className="label">Hungora for Business</span>
      <h1>
        Run every table, <span className="soft">grow every night.</span>
      </h1>
      <p className="lead">
        One dashboard for live bookings, tables, menus, offers, QR bill payments and settlements, so your floor runs
        smoothly and every rupee is accounted for.
      </p>
      <div className="actions">
        <a href="#demo" className="btn btn-primary">
          Request a free demo <IconArrowRight size={18} />
        </a>
        <a href={OWNER_LOGIN} className="btn btn-ghost">
          Owner login
        </a>
      </div>
      <ul className="ticks biz-proof">
        {['No double bookings', 'Transparent commission', 'Scheduled settlements'].map((t) => (
          <li key={t}>
            <IconCheck size={18} /> {t}
          </li>
        ))}
      </ul>
      <div className="sr-only">
        Preview of the Hungora owner dashboard. Covers tonight: 128, up 18% on last Friday. Tables live: 14 of 18, 4 free
        at 8:30. Receivable: ₹42,860, next payout Monday. Live bookings:{' '}
        {liveBookings.map((b) => `${b.time}, ${b.guest}, ${b.table}, ${b.status}`).join('; ')}. Bill paid, T-04, ₹2,340.
      </div>
    </Room>
  )
}

/* ---------------------------------------------------------------- what sets us apart */

const pillars = [
  {
    title: 'Real-time floor control',
    body: 'Every booking, hold and seating update lands on your dashboard the moment it happens.',
  },
  {
    title: 'Fair, transparent money',
    body: 'Commission is calculated only on what you actually earn. Platform-funded offers never cut your share.',
  },
  {
    title: 'Guests who come back',
    body: 'Offers, reviews and a smooth pay-at-table experience turn first visits into regulars.',
  },
]

function Pillars() {
  return (
    <Sheet id="why">
      <Head label="What sets us apart">Built for how restaurants actually run.</Head>
      <Columns items={pillars} numbered />
    </Sheet>
  )
}

/* ---------------------------------------------------------------- the owner panel */

const features: RowItem[] = [
  {
    title: 'Live bookings',
    highlight: 'real-time updates',
    img: photos.counter,
    sign: IconCalendar,
    body: 'Accept or decline requests, then mark guests seated and completed. Every step notifies the guest automatically.',
  },
  {
    title: 'Table management',
    highlight: 'floor control',
    img: photos.room,
    sign: IconUsers,
    body: 'Set up floors, capacities and time slots for every branch, and see availability in real time.',
  },
  {
    title: 'Menu & pricing',
    highlight: 'full control',
    img: photos.curry,
    dish: 'thali',
    body: 'Update dishes, prices and availability whenever you like. Guests always see your real menu price.',
  },
  {
    title: 'Offers you control',
    highlight: 'your discounts',
    img: photos.offerBoard,
    sign: IconTag,
    body: 'Create percentage, flat or BOGO offers with limits, valid days and funding split between you, Hungora or a bank.',
  },
  {
    title: 'Reviews',
    highlight: 'verified feedback',
    img: photos.friends,
    sign: IconStar,
    body: 'Guests are asked to review after their meal, so you hear real feedback from verified diners.',
  },
  {
    title: 'Reports & settlements',
    highlight: 'transparent earnings',
    img: photos.receipt,
    sign: IconReceipt,
    body: 'Every completed visit becomes a locked invoice with a full discount and commission breakup.',
  },
]

function OwnerPanel() {
  return (
    <Sheet id="features" tint>
      <Head label="The owner panel">
        Everything your restaurant needs, <span className="soft">in one place.</span>
      </Head>
      <Rows items={features} />
    </Sheet>
  )
}

/* ---------------------------------------------------------------- booking lifecycle */

const lifecycle = [
  ['Held', 'Table locked for 5 minutes while the guest books.'],
  ['Pending', 'Deposit paid (if you ask for one). You get an alert.'],
  ['Confirmed', 'You accept. The guest is notified straight away.'],
  ['Seated', 'Guest arrives. Mark them seated in one tap.'],
  ['Completed', 'Meal done. Invoice is locked and a review is requested.'],
]

function Lifecycle() {
  return (
    <Sheet id="how">
      <Head label="How a booking flows" lead="Each status change updates your dashboard and the guest's app at the same time.">
        From tap to table, every step tracked.
      </Head>
      <ol className="flow">
        {lifecycle.map(([title, body], i) => (
          <li key={title}>
            <span className="step-no">{two(i + 1)}</span>
            <strong>{title}</strong>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </Sheet>
  )
}

/* ---------------------------------------------------------------- transparent earnings */

const commissionPoints = [
  {
    title: 'Lower Commission',
    body: 'HUNGORA offers a significantly lower commission rate compared to competing platforms.',
  },
  {
    title: 'Fair Commission Calculation',
    body: 'Commission is charged only on the eligible transaction value after deducting restaurant-funded discounts.',
  },
  {
    title: 'HUNGORA-Funded Offers',
    body: "Promotional offers funded by HUNGORA or its banking partners are fully absorbed by HUNGORA and never reduce the restaurant's earnings.",
  },
  {
    title: 'Complete Transparency',
    body: 'Every transaction invoice provides a clear, itemised breakdown of the food value, discounts, commission and final settlement amount.',
  },
]

const payoutSteps = ['Pending', 'Processing', 'Generated', 'Paid']

function Earnings() {
  return (
    <Sheet id="earnings" tint>
      <div className="split">
        <div className="row__photo split__photo">
          <img src={photos.ribs} alt="Glazed ribs served on a board with potatoes and tomatoes" loading="lazy" decoding="async" width={1100} height={825} />
          <Plate dish="idli" className="row__plate" />
        </div>
        <div>
          <span className="label">Beyond reservations</span>
          <h2>Know exactly what you earn, on every bill.</h2>
          <ul className="rows biz-earn">
            {commissionPoints.map(({ title, body }) => (
              <li key={title}>
                <strong>{title}</strong>
                <p>{body}</p>
              </li>
            ))}
            <li>
              <strong>Settlement cycle</strong>
              <ol className="payout">
                {payoutSteps.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
              <p>
                Daily, weekly, bi-weekly or monthly, whichever you choose. Payouts go straight to your bank account with
                a transaction reference and a downloadable report.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </Sheet>
  )
}

/* ---------------------------------------------------------------- why team up */

const reasons = [
  { title: 'More visibility', body: 'Get discovered by diners searching and booking on the Hungora app.' },
  { title: 'Offers with guardrails', body: 'Usage limits, minimum bill and approval checks keep every offer under control.' },
  { title: 'Faster table turns', body: 'Pay-at-table and instant status updates free up tables sooner.' },
]

function Reasons() {
  return (
    <Sheet>
      <Head label="Why team up with Hungora">Fill more tables without giving up control.</Head>
      <Columns items={reasons} />
    </Sheet>
  )
}

/* ---------------------------------------------------------------- FAQ */

const faqs = [
  {
    q: 'How do I manage reservations?',
    a: 'Every new booking shows up in the owner panel with a notification. Accept or decline it, then mark the guest seated and completed as the meal goes on.',
  },
  {
    q: 'Can two guests book the same table?',
    a: 'No. While a guest is booking, the table is held for 5 minutes. If they don’t finish, the hold is released automatically and the table is free again.',
  },
  {
    q: 'Can I ask guests for a deposit?',
    a: 'Yes. Turn on deposits in your booking settings. Guests pay through Razorpay or their Hungora wallet, and cancelled bookings are refunded automatically.',
  },
  {
    q: 'How do offers work?',
    a: 'You create the offer (type, value, limits, valid days and who funds it). Offers that need review go to the Hungora team for approval, and you are notified once they go live.',
  },
  {
    q: 'How is commission calculated?',
    a: 'Commission is charged on the bill after the discounts you fund. Discounts funded by Hungora or a bank partner are not taken out of your share.',
  },
  {
    q: 'When do I get paid?',
    a: 'Settlements run on your chosen cycle (daily, weekly, bi-weekly or monthly). You get a settlement report and the payout is transferred to your bank account.',
  },
  {
    q: 'Do guests pay the bill through Hungora?',
    a: 'They can. Guests scan your QR code, apply any eligible offer, and pay. The bill is marked paid on your dashboard and an invoice is created automatically.',
  },
  {
    q: 'I run multiple outlets. Is that supported?',
    a: 'Yes. Add each branch with its own tables, menu and timings, and manage all of them from one login.',
  },
]

function Faq() {
  return (
    <Sheet id="faqs" tint className="ask">
      <div className="ask__head">
        <Head label="FAQs">Questions restaurant owners ask us.</Head>
        <Plate dish="curdrice" className="ask__plate" />
      </div>
      <Accordion id="faq" items={faqs} />
    </Sheet>
  )
}

/* ---------------------------------------------------------------- demo form */

const DEMO_ENDPOINT = '/api/partner-applications/demo'

type DemoStatus = 'idle' | 'sending' | 'done' | 'error'

function Demo() {
  const [status, setStatus] = useState<DemoStatus>('idle')
  const [message, setMessage] = useState('')

  // Sends the request to the backend, where it is stored with the partner applications. If the server cannot be
  // reached, it falls back to the pre-filled email the form used before, so no request is lost.
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const get = (k: string) => String(d.get(k) ?? '').trim()
    const payload = {
      name: get('name'),
      restaurant: get('restaurant'),
      city: get('city'),
      phone: get('phone'),
      outlets: get('outlets'),
      notes: get('notes'),
    }

    setStatus('sending')
    setMessage('')
    try {
      const res = await fetch(DEMO_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        form.reset()
        setStatus('done')
        setMessage(data?.message || 'Thanks! Our team will call you to schedule your demo.')
        return
      }
      if (res.status === 422 || res.status === 400 || res.status === 429) {
        setStatus('error')
        setMessage(
          res.status === 429
            ? 'Too many requests from this connection. Please try again later.'
            : data?.message || 'Please check your details and try again.',
        )
        return
      }
      throw new Error(`HTTP ${res.status}`)
    } catch {
      const body = [
        `Name: ${payload.name}`,
        `Restaurant: ${payload.restaurant}`,
        `City: ${payload.city}`,
        `Phone: ${payload.phone}`,
        `Outlets: ${payload.outlets}`,
        `Notes: ${payload.notes}`,
      ].join('\n')
      const subject = `Demo request — ${payload.restaurant || 'Hungora for Business'}`
      window.location.href = `mailto:${DEMO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus('error')
      setMessage('We could not reach our server, so we opened a pre-filled email to our team instead.')
    }
  }

  return (
    <section className="card-section" id="demo">
      <div className="paper">
        <span className="label">Ready to join us?</span>
        <h2>
          Book your demo. <span className="soft">See your restaurant on Hungora.</span>
        </h2>
        <p className="lead">
          Tell us a little about your place and our team will walk you through the owner panel, set up your tables and
          menu, and get you live.
        </p>

        <form onSubmit={onSubmit} onInput={() => status !== 'sending' && status !== 'idle' && setStatus('idle')}>
          <div className="fields">
            <label className="field">
              <span>Your name</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label className="field">
              <span>Restaurant name</span>
              <input name="restaurant" required autoComplete="organization" />
            </label>
            <label className="field">
              <span>City</span>
              <input name="city" required autoComplete="address-level2" />
            </label>
            <label className="field">
              <span>Outlets</span>
              <select name="outlets" defaultValue="1">
                <option value="1">1</option>
                <option value="2-5">2–5</option>
                <option value="6+">6+</option>
              </select>
            </label>
            <label className="field full">
              <span>Phone</span>
              <input name="phone" type="tel" required autoComplete="tel" pattern="[0-9+\s\-]{8,15}" />
            </label>
            <label className="field full">
              <span>
                Tell us about your requirements. <em>(optional)</em>
              </span>
              <textarea
                name="notes"
                rows={4}
                maxLength={2000}
                placeholder="Share your questions, restaurant details or requirements with us."
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
            {status === 'sending' ? (
              <>Sending…</>
            ) : status === 'done' ? (
              <>
                <IconCheck size={18} /> Request received
              </>
            ) : (
              <>
                Request a free demo <IconArrowRight size={18} />
              </>
            )}
          </button>
          {message && (
            <p className={`biz-status ${status === 'error' ? 'form-error' : ''}`} role="status">
              {message}
            </p>
          )}
        </form>
        <p className="biz-login">
          Already a partner? <a href={OWNER_LOGIN}>Sign in to the owner panel</a>
        </p>
      </div>
    </section>
  )
}

export default function Business() {
  return (
    <>
      <Top />
      <Pillars />
      <OwnerPanel />
      <Lifecycle />
      <Earnings />
      <Reasons />
      <Faq />
      <Demo />
    </>
  )
}
