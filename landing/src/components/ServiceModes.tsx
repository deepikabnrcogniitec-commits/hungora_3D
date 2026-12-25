import Room from './Room'
import Sheet, { Rows } from './Sheet'
import { IconArrowRight, IconCalendar, IconCheck, IconClock, IconFork, IconPin, IconTag } from './Icons'
import { photos, unsplash } from '../content/photos'
import takeawayBox from '../assets/takeaway-box.jpg'
import takeawayBag from '../assets/takeaway-bag.jpg'

const modes = [
  {
    key: 'dine',
    icon: IconFork,
    eyebrow: 'Dine in',
    img: photos.diningRoom,
    alt: 'A warmly lit restaurant dining room with tables laid out',
    inset: { src: unsplash('photo-1414235077428-338989a2e8c0', 420, 420, 'entropy'), alt: 'A plated starter on a candle-lit table' },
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
    icon: IconPin,
    eyebrow: 'Take away',
    img: takeawayBox,
    alt: 'A burger and fries packed in a kraft takeaway box',
    inset: { src: takeawayBag, alt: 'A paper takeaway bag with a food container ready for pickup' },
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
      <Sheet tint>
        <Rows
          numbered={false}
          items={modes.map((m) => ({
            ...m,
            chip: (
              <>
                <m.icon size={17} /> {m.eyebrow}
              </>
            ),
            extra: (
              <>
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
              </>
            ),
          }))}
        />
      </Sheet>
    </div>
  )
}
