import Sheet, { Columns, Head, Plate, Rows } from './Sheet'
import { IconCheck, IconScale } from './Icons'
import { photos } from '../content/photos'
import banner from '../assets/banner.png'

const values = (
  [
  ['Transparency', 'The menu price you see is the price you pay.'],
  ['Customer first', "Every decision starts with what's best for the diner."],
  ['Fair partnership', 'Low, honest commission — we grow when you grow.'],
  ['Innovation', 'The whole dining journey, quietly simplified.'],
  ['Trust', 'Relationships that outlast a single reservation.'],
  ['Excellence', 'An exceptional experience, every booking.'],
  ] as const
).map(([title, body]) => ({ title, body }))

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

/** About, brand promise, values, vision and mission. */
export default function About() {
  return (
    <>
      <Sheet id="about">
        <div className="split about">
          <Head
            label="About Hungora"
            lead={
              <>
                India&rsquo;s next-generation platform for restaurant discovery, reservations, dine-in and digital
                payment — built to make eating out more transparent, affordable and rewarding for everyone at the table.
              </>
            }
          >
            Trust in every reservation. <span className="soft">Value in every meal.</span>
          </Head>
          <img className="about__art" src={banner} alt="Hungora app showing a reserved table, held timer and split bill" loading="lazy" width={1484} height={1060} />
        </div>
      </Sheet>

      <Sheet id="promise" tint>
        <Head
          label="Brand promise"
          lead="Fair to the diner, fair to the restaurant — every feature we build has to work for both sides of the table."
        >
          Hospitality and technology, <span className="soft">on the same side.</span>
        </Head>
        <Rows
          items={[
            { label: 'For diners', title: 'Dining made transparent', img: photos.plating, alt: 'Diners enjoying meal', dish: 'paniyaram', extra: <Points items={dinerBenefits} /> },
            { label: 'For restaurant partners', title: 'Partnership, not commission', img: photos.host, alt: 'A smiling chef in the dining room', sign: IconScale, extra: <Points items={partnerBenefits} /> },
          ]}
        />
      </Sheet>

      <Sheet className="values">
        <Plate dish="curdrice" className="values__plate" />
        <Head>Our values</Head>
        <Columns items={values} numbered />
      </Sheet>

      <section id="vision" className="band">
        <img src={photos.dinner} alt="" loading="lazy" decoding="async" width={2000} height={1200} />
        <div className="band__in">
          <span className="label">Vision &amp; mission</span>
          <h2>
            Where we&rsquo;re headed, <span className="soft">and how we get there.</span>
          </h2>
          <div className="band__two">
            <div>
              <strong>Our Vision</strong>
              <p>
                To become India&rsquo;s most trusted digital dining ecosystem — one that enriches every dining
                experience and empowers every restaurant.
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
        </div>
      </section>
    </>
  )
}
