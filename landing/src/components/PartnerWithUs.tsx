import { useEffect, useState } from 'react'
import PartnerForm from './PartnerForm'
import Room, { Tour } from './Room'
import { IconArrowRight } from './Icons'

const steps = [
  ['Apply', 'Tell us about your restaurant — it takes a few minutes.'],
  ['Set up', 'Add your menu, tables and the offers you want to run.'],
  ['Go live', 'Guests start booking. You watch it happen in real time.'],
]

const tools = [
  {
    title: 'Live bookings',
    highlight: 'real-time updates',
    body: 'Accept or decline requests, then mark guests seated and completed. Every step notifies the guest automatically.',
  },
  {
    title: 'Table management',
    highlight: 'floor control',
    body: 'Set up floors, capacities and time slots for every branch, and see availability in real time.',
  },
  {
    title: 'Menu & pricing',
    highlight: 'full control',
    body: 'Update dishes, prices and availability whenever you like. Guests always see your real menu price.',
  },
  {
    title: 'Offers you control',
    highlight: 'your discounts',
    body: 'Create percentage, flat or BOGO offers with limits, valid days and funding split.',
  },
  {
    title: 'Reviews',
    highlight: 'verified feedback',
    body: 'Guests are asked to review after their meal, so you hear real feedback from verified diners.',
  },
  {
    title: 'Reports & settlements',
    highlight: 'transparent earnings',
    body: 'Every completed visit becomes a locked invoice with a full discount and commission breakup.',
  },
]

export default function PartnerWithUs() {
  const [formOpen, setFormOpen] = useState(false)

  // /grow-with-hungora#apply opens the form straight away, so other pages and emails can link to it.
  useEffect(() => {
    if (window.location.hash === '#apply') setFormOpen(true)
  }, [])

  const apply = (
    <div className="actions">
      <button type="button" className="btn btn-primary" onClick={() => setFormOpen(true)}>
        Become a partner <IconArrowRight size={18} />
      </button>
    </div>
  )

  return (
    <div id="partner">
      <Room shot="partner-top" className="page-top">
        <span className="label">Grow With HUNGORA</span>
        <h1>
          More guests at your tables. <span className="soft">Full control of your restaurant.</span>
        </h1>
        <p className="lead">
          Join the restaurants already filling their tables through Hungora. A fair, low-commission model, more
          visibility, and you stay in charge of your pricing, brand and guest experience.
        </p>
        {apply}
      </Room>

      <Room shot="partner-steps" side="right">
        <ol className="rows">
          {steps.map(([title, body], i) => (
            <li key={title}>
              <h3>
                {i + 1}. {title}
              </h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        {apply}
      </Room>

      <Tour name="tool" items={tools} />

      <PartnerForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  )
}
