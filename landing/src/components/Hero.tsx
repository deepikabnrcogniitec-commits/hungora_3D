import { IconArrowRight, IconSearch } from './Icons'
import { cuisines } from '../content/cuisines'

const TITLE_LINES = ['Great Food.', 'Good Moments.', 'Together.']

export default function Hero() {
  return (
    <section id="top" className="room hero">
      <div className="room__col">
        <h1 aria-label={TITLE_LINES.join(' ')}>
          {TITLE_LINES.map((line, i) => (
            <span className="hero__line" key={line} aria-hidden="true">
              <span className={i === 2 ? 'hero__accent' : undefined}>{line}</span>
            </span>
          ))}
        </h1>
        <p className="lead">
          Discover restaurants, reserve your table, <br />
          and enjoy genuine value.
        </p>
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
        <div className="hero__more">
          <a href="#download" className="btn btn-ghost">
            Get the app <IconArrowRight size={18} />
          </a>
          <nav className="hero__quick" aria-label="Popular cuisines">
            {cuisines.slice(0, 3).map((c) => (
              <a key={c.search} href={`/restaurants?cuisine=${encodeURIComponent(c.search)}`}>
                <img src={c.image.replace('w=720&h=720', 'w=96&h=96')} alt="" width={44} height={44} />
                {c.search}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
