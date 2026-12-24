import { IconArrowRight, IconSearch } from './Icons'
import { cuisines } from '../content/cuisines'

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
        <form className="seek" action="/restaurants" role="search">
          <IconSearch size={22} />
          <label className="sr-only" htmlFor="seek">
            Restaurant, cuisine or city
          </label>
          <input id="seek" name="q" type="search" placeholder="Restaurant, cuisine or city" enterKeyHint="search" autoComplete="off" />
          <button className="btn btn-primary">
            <span>Find a table</span> <IconArrowRight size={20} />
          </button>
        </form>
        <p className="hero__quick">
          Or start with
          {cuisines.slice(0, 3).map((c) => (
            <a key={c.search} href={`/restaurants?cuisine=${encodeURIComponent(c.search)}`}>
              {c.search}
            </a>
          ))}
          <a href="#download">Get the app</a>
        </p>
      </div>
    </section>
  )
}
