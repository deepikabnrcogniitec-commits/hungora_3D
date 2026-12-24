import { IconArrowRight } from './Icons'

const TITLE_LINES = ['Great Food.', 'Good Moments.', 'Together.']

export default function Hero() {
  return (
    <section id="top" className="room hero">
      <div className="room__col">
        <h1 aria-label={TITLE_LINES.join(' ')}>
          {TITLE_LINES.map((line) => (
            <span className="hero__line" key={line} aria-hidden="true">
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero__tagline">Discover Better. Dine Smarter.</p>
        <p className="lead">Discover restaurants, reserve your table, and enjoy genuine value.</p>
        <div className="actions">
          <a href="/restaurants" className="btn btn-primary">
            Reserve a table <IconArrowRight size={18} />
          </a>
          <a href="#download" className="btn btn-ghost">
            Get the app
          </a>
        </div>
      </div>
    </section>
  )
}
