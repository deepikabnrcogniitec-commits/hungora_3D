import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { IconArrowRight, IconStar } from './Icons'
import { cuisines } from '../content/cuisines'
import { area, listRestaurants, photo, restaurantCities, restaurantHref, rupees, type Filters, type Restaurant } from '../api/restaurants'
import { pinStore, resultStore } from '../three/pictureStore'

const empty: Filters = { q: '', cuisine: '', city: '', price: '', rating: '', sort: '', page: 1 }
const keys = ['q', 'cuisine', 'city', 'price', 'rating', 'sort'] as const

const fromUrl = (): Filters => {
  const p = new URLSearchParams(window.location.search)
  return { ...empty, ...Object.fromEntries(keys.map((k) => [k, p.get(k) ?? ''])) }
}
const toUrl = (f: Filters) => {
  const p = new URLSearchParams(window.location.search)
  keys.forEach((k) => (f[k] ? p.set(k, f[k]) : p.delete(k)))
  const s = p.toString()
  window.history.replaceState(null, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`)
}

const PRICES = [['$', '₹ Easy on the wallet'], ['$$', '₹₹ Mid range'], ['$$$', '₹₹₹ Special evening'], ['$$$$', '₹₹₹₹ Fine dining']]
const RATINGS = [['4.5', '4.5 and up'], ['4', '4 and up'], ['3', '3 and up']]
const SORTS = [['rating', 'Highest rated'], ['costLow', 'Cost, low to high'], ['costHigh', 'Cost, high to low'], ['newest', 'Newest']]

/** Restaurant search on the live backend. The scene shows a pin for each result and the photo of the one in view. */
export default function Discover() {
  const [filters, setFilters] = useState(fromUrl)
  const [text, setText] = useState(filters.q)
  const [cities, setCities] = useState<string[]>([])
  const [list, setList] = useState<Restaurant[]>([])
  const [total, setTotal] = useState(0)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const active = resultStore.use((s) => s.active)
  const rows = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    restaurantCities(ctrl.signal).then(setCities).catch(() => {})
    return () => ctrl.abort()
  }, [])

  useEffect(() => {
    toUrl(filters)
    const ctrl = new AbortController()
    setState('loading')
    listRestaurants(filters, ctrl.signal)
      .then((r) => {
        setList((old) => (filters.page === 1 ? r.restaurants : [...old, ...r.restaurants.filter((n) => !old.some((o) => o._id === n._id))]))
        setTotal(r.total)
        setState('ready')
        if (filters.page === 1) resultStore.set({ active: 0 })
      })
      .catch((e) => {
        if (e.name === 'AbortError') return
        setError(e.message)
        setState('error')
      })
    return () => ctrl.abort()
  }, [filters, retry])

  useEffect(() => {
    resultStore.set({ photos: list.map(photo) })
    pinStore.set({ names: list.slice(0, 12).map((r) => r.name) })
  }, [list])

  // the restaurant nearest the middle of the screen is the one on the wall
  useEffect(() => {
    let frame = 0
    const pick = () => {
      frame = 0
      const items = rows.current?.children
      if (!items?.length || items[0].getBoundingClientRect().top > window.innerHeight * 0.75) return
      const middle = window.innerHeight * 0.48
      let best = 0
      let gap = Infinity
      for (let i = 0; i < items.length; i++) {
        const r = items[i].getBoundingClientRect()
        const d = Math.abs((r.top + r.bottom) / 2 - middle)
        if (d < gap) [best, gap] = [i, d]
      }
      if (resultStore.get().active !== best) resultStore.set({ active: best })
    }
    const onScroll = () => (frame ||= requestAnimationFrame(pick))
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [list])

  const change = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch, page: 1 }))
  const search = (e: FormEvent) => {
    e.preventDefault()
    change({ q: text.trim() })
    document.getElementById('results')?.scrollIntoView()
  }
  const clear = () => {
    setText('')
    setFilters(empty)
  }
  const filtered = keys.some((k) => k !== 'sort' && filters[k])
  const now = list[active]
  const cuisineOptions = useMemo(() => {
    const known = cuisines.map((c) => c.search)
    return filters.cuisine && !known.includes(filters.cuisine) ? [filters.cuisine, ...known] : known
  }, [filters.cuisine])

  const select = (label: string, key: 'cuisine' | 'city' | 'price' | 'rating' | 'sort', any: string, options: string[][]) => (
    <label className="pick">
      <span>{label}</span>
      <select value={filters[key]} onChange={(e) => change({ [key]: e.target.value })}>
        <option value="">{any}</option>
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <>
      <section id="find" className="room room--left page-top find">
        <div className="room__col">
          <h1>Find a table</h1>
          <form className="find__form" role="search" onSubmit={search}>
            <label className="sr-only" htmlFor="q">
              Restaurant, cuisine or city
            </label>
            <input id="q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Restaurant, cuisine or city" enterKeyHint="search" />
            <button className="btn btn-primary">Search</button>
          </form>
          <div className="find__picks">
            {select('City', 'city', 'All cities', cities.map((c) => [c, c]))}
            {select('Cuisine', 'cuisine', 'All cuisines', cuisineOptions.map((c) => [c, c]))}
          </div>
          {now && (
            <a className="find__now" href={restaurantHref(now)}>
              <strong>{now.name}</strong>
              <span>{[now.cuisine?.slice(0, 2).join(', '), area(now)].filter(Boolean).join('. ')}</span>
            </a>
          )}
        </div>
      </section>

      <section id="results" className="room room--left results">
        <div className="room__col">
          <h2>{state === 'ready' || list.length ? (total === 1 ? '1 restaurant' : `${total} restaurants`) : 'Restaurants'}</h2>
          <div className="results__picks">
            {select('Price', 'price', 'Any price', PRICES)}
            {select('Rating', 'rating', 'Any rating', RATINGS)}
            {select('Sort by', 'sort', 'Most relevant', SORTS)}
          </div>
          <p className="sr-only" role="status">
            {state === 'loading' ? 'Searching' : state === 'ready' ? `${total} restaurants found` : ''}
          </p>

          {state === 'error' && (
            <div className="notice" role="alert">
              <p>{error}</p>
              <button type="button" className="btn btn-ghost" onClick={() => setRetry((n) => n + 1)}>
                Try again
              </button>
            </div>
          )}
          {state === 'ready' && !list.length && (
            <div className="notice">
              <p>{filtered ? 'No restaurants match this search.' : 'No restaurants are listed yet. Please check back soon.'}</p>
              {filtered && (
                <button type="button" className="btn btn-ghost" onClick={clear}>
                  Clear the search
                </button>
              )}
            </div>
          )}

          <ul className="results__list" ref={rows} data-busy={state === 'loading' && filters.page === 1}>
            {list.map((r, i) => (
              <li key={r._id}>
                <a href={restaurantHref(r)} data-active={i === active} onPointerEnter={() => resultStore.set({ active: i })} onFocus={() => resultStore.set({ active: i })}>
                  {photo(r) ? <img src={photo(r)} alt="" loading="lazy" width={132} height={99} /> : <span className="results__blank" aria-hidden="true">{r.name[0]}</span>}
                  <span className="results__text">
                    <strong>{r.name}</strong>
                    <span>{r.cuisine?.slice(0, 3).join(', ')}</span>
                    <span>{area(r)}</span>
                  </span>
                  <span className="results__facts">
                    {r.averageRating > 0 && (
                      <span className="stars">
                        <IconStar size={15} /> {r.averageRating.toFixed(1)}
                      </span>
                    )}
                    {r.costForTwo ? <span>{rupees(r.costForTwo)} for two</span> : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {list.length < total && (
            <div className="actions">
              <button type="button" className="btn btn-ghost" disabled={state === 'loading'} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>
                Show more <IconArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
