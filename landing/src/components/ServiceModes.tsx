import Room from './Room'
import { IconArrowRight, IconCalendar, IconCheck, IconClock, IconTag } from './Icons'

const modes = [
  {
    key: 'dine',
    eyebrow: 'Dine in',
    title: 'Book the table, skip the wait.',
    body: 'Pick a restaurant, lock your table for 5 minutes and walk in to a seat that is already yours. Split the bill at the end in one tap.',
    points: [
      { icon: IconCalendar, text: 'Reserve any time slot' },
      { icon: IconTag, text: 'Best offer applied automatically' },
      { icon: IconCheck, text: 'Split the bill your way' },
    ],
    cta: 'Reserve a table',
    href: '/restaurants',
  },
  {
    key: 'take',
    eyebrow: 'Take away',
    title: 'Order ahead, grab and go.',
    body: 'Choose your dishes in the app, pay once and pick them up hot when they are ready — no queue at the counter, no guessing.',
    points: [
      { icon: IconClock, text: 'Ready when you arrive' },
      { icon: IconTag, text: 'Same offers as dine in' },
      { icon: IconCheck, text: 'Pay in the app, just collect' },
    ],
    cta: 'Order for pickup',
    href: '#download',
  },
]

/** Dine in at a terrace table, or take away from the bar. */
export default function ServiceModes() {
  return (
    <div id="ways">
      <Room shot="ways-top" className="page-top">
        <span className="label">How Do You Want to Dine?</span>
        <h1>
          Sit down, or <span className="soft">take it with you.</span>
        </h1>
        <p className="lead">
          Whether you want a table for the evening or dinner in a bag, it all happens in one app.
        </p>
      </Room>
      {modes.map((m, i) => (
        <Room key={m.key} shot={m.key} side={i ? 'left' : 'right'}>
          <span className="label">{m.eyebrow}</span>
          <h2>{m.title}</h2>
          <p className="lead">{m.body}</p>
          <ul className="ticks">
            {m.points.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={18} />
                {text}
              </li>
            ))}
          </ul>
          <div className="actions">
            <a href={m.href} className="btn btn-primary">
              {m.cta} <IconArrowRight size={18} />
            </a>
          </div>
        </Room>
      ))}
    </div>
  )
}
