import Room from './Room'
import { IconCheck } from './Icons'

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

const Points = ({ items }: { items: string[] }) => (
  <ul className="ticks">
    {items.map((item) => (
      <li key={item}>
        <IconCheck size={18} />
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

/** About, brand promise, values, vision and mission. The camera walks from the terrace into the dining hall. */
export default function About() {
  return (
    <>
      <Room id="about" side="right">
        <span className="label">About Hungora</span>
        <h2>
          Trust in every reservation. <span className="soft">Value in every meal.</span>
        </h2>
        <p className="lead">
          India&rsquo;s next-generation platform for restaurant discovery, reservations, dine-in and digital payment —
          built to make eating out more transparent, affordable and rewarding for everyone at the table.
        </p>
      </Room>

      <div id="promise">
        <Room shot="promise">
          <span className="label">Brand promise</span>
          <h2>
            Hospitality and technology, <span className="soft">on the same side.</span>
          </h2>
          <p className="lead">
            Fair to the diner, fair to the restaurant — every feature we build has to work for both sides of the table.
          </p>
        </Room>

        <Room shot="diners" side="right">
          <span className="label">For diners</span>
          <h3 className="tour__title">Dining made transparent</h3>
          <Points items={dinerBenefits} />
        </Room>

        <Room shot="partners">
          <span className="label">For restaurant partners</span>
          <h3 className="tour__title">Partnership, not commission</h3>
          <Points items={partnerBenefits} />
        </Room>

        <Room shot="values" side="wide">
          <h2>Our values</h2>
          <div className="columns">
            {values.map(([title, body]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </Room>
      </div>

      <Room id="vision" side="right" className="vision">
        <span className="label">Vision &amp; mission</span>
        <h2>
          Where we&rsquo;re headed, <span className="soft">and how we get there.</span>
        </h2>
        <div className="rows vision__rows">
          <div>
            <strong>Our Vision</strong>
            <p>
              To become India&rsquo;s most trusted digital dining ecosystem — one that enriches every dining experience
              and empowers every restaurant.
            </p>
          </div>
          <div>
            <strong>Our Mission</strong>
            <p>
              To connect people with exceptional restaurants through seamless technology, trusted partnerships and
              authentic experiences.
            </p>
          </div>
        </div>
      </Room>
    </>
  )
}
