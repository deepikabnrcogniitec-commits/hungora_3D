import { useEffect, useMemo, useState } from 'react'
import Room from './Room'
import { IconArrowRight, IconStar } from './Icons'
import {
  area, bookHref, directionsHref, getMenu, getOffers, getReviews, photo, rupees,
  type MenuCategory, type MenuItem, type Offer, type Restaurant, type Review,
} from '../api/restaurants'
import { sameOrigin } from '../api/http'
import { clock, closedOn, hoursOn } from '../lib/when'
import { dishStore, placeStore } from '../three/pictureStore'

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).replace(/[-_]/g, ' ') : s)
const offerValue = (o: Offer) => (o.type === 'percentage' && o.discountValue ? `${o.discountValue}% off` : o.type === 'flat' && o.discountValue ? `${rupees(o.discountValue)} off` : o.type === 'bogo' ? 'Buy one, get one' : '')
const WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

/** Tells search engines which restaurant this is. */
function useSeo(r: Restaurant | null) {
  useEffect(() => {
    if (!r) return
    document.title = `${r.name}, ${r.address?.city ?? 'Chennai'} — Book a table on Hungora`
    if (r.description) document.querySelector('meta[name="description"]')?.setAttribute('content', r.description.slice(0, 160))
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = `https://hungora.com/restaurant?r=${encodeURIComponent(r.slug || r._id)}`
    const data = document.createElement('script')
    data.type = 'application/ld+json'
    data.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Restaurant',
      name: r.name,
      description: r.description,
      image: r.images?.map((i) => i.url),
      servesCuisine: r.cuisine,
      telephone: r.contact?.phone,
      acceptsReservations: true,
      address: { '@type': 'PostalAddress', streetAddress: r.address?.street, addressLocality: r.address?.city, addressRegion: r.address?.state, postalCode: r.address?.pincode, addressCountry: 'IN' },
      ...(r.totalReviews > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: r.averageRating, reviewCount: r.totalReviews } }),
    })
    document.head.append(link, data)
    return () => {
      link.remove()
      data.remove()
    }
  }, [r])
}

export default function Place({ restaurant: r, error }: { restaurant: Restaurant | null; error: string }) {
  const [menu, setMenu] = useState<MenuCategory[] | null>(null)
  const [offers, setOffers] = useState<Offer[]>([])
  useSeo(r)

  useEffect(() => {
    if (!r) return
    placeStore.set({ photos: [photo(r), ...r.images.map((i) => sameOrigin(i.url)).filter((u) => u !== photo(r))], active: 0 })
    const ctrl = new AbortController()
    getMenu(r._id, ctrl.signal).then(setMenu).catch((e) => e.name !== 'AbortError' && setMenu([]))
    getOffers(r._id, ctrl.signal).then(setOffers).catch(() => {})
    return () => ctrl.abort()
  }, [r])

  if (!r)
    return (
      <section id="place" className="room room--left page-top">
        <div className="room__col" role={error ? 'alert' : 'status'}>
          <h1>{error ? 'No table here' : 'Opening the doors'}</h1>
          <p className="lead">{error || 'Fetching the menu and photos.'}</p>
          {error && (
            <div className="actions">
              <a className="btn btn-primary" href="/restaurants">
                See all restaurants <IconArrowRight size={18} />
              </a>
            </div>
          )}
        </div>
      </section>
    )

  return (
    <>
      <Intro r={r} hasMenu={Boolean(menu?.length)} />
      <Visit r={r} offers={offers} />
      {menu && menu.length > 0 && <Menu categories={menu} />}
      <Reviews r={r} />
      <Room id="reserve">
        <h2>Your table at {r.name}</h2>
        <p className="lead">Pick the date, the time and the exact table.</p>
        <div className="actions">
          <a className="btn btn-primary" href={bookHref(r)}>
            Book a table <IconArrowRight size={18} />
          </a>
        </div>
      </Room>
    </>
  )
}

function Intro({ r, hasMenu }: { r: Restaurant; hasMenu: boolean }) {
  const { photos, active } = placeStore.use((s) => s)
  const today = new Date()
  const slots = hoursOn(r, today)?.slots ?? []
  return (
    <Room id="place" className="page-top place">
      <span className="label">{r.cuisine?.join(', ')}</span>
      <h1>{r.name}</h1>
      <p className="place__facts">
        {r.averageRating > 0 && (
          <span className="stars">
            <IconStar size={17} /> {r.averageRating.toFixed(1)}
            {r.totalReviews > 0 && ` from ${r.totalReviews} ${r.totalReviews === 1 ? 'review' : 'reviews'}`}
          </span>
        )}
        {r.costForTwo ? <span>{rupees(r.costForTwo)} for two</span> : null}
        {closedOn(r, today) ? <span>Closed today</span> : slots.length > 0 && <span>Open today {slots.map((s) => `${clock(s.open)} to ${clock(s.close)}`).join(', ')}</span>}
      </p>
      {r.description && <p className="lead">{r.description}</p>}
      <div className="actions">
        <a className="btn btn-primary" href={bookHref(r)}>
          Book a table <IconArrowRight size={18} />
        </a>
        {hasMenu && (
          <a className="btn btn-ghost" href="#menu">
            See the menu
          </a>
        )}
      </div>
      {photos.length > 1 && (
        <div className="place__photos" role="group" aria-label={`Photos of ${r.name}`}>
          {photos.map((url, i) => (
            <button key={url} type="button" aria-pressed={i === active} aria-label={`Photo ${i + 1} of ${photos.length}`} onClick={() => placeStore.set({ active: i })}>
              <img src={url} alt="" loading="lazy" width={84} height={63} />
            </button>
          ))}
        </div>
      )}
    </Room>
  )
}

function Visit({ r, offers }: { r: Restaurant; offers: Offer[] }) {
  const hours = WEEK.flatMap((day) => r.operatingHours?.filter((h) => h.day?.toLowerCase() === day) ?? [])
  return (
    <Room id="visit" side="right" className="visit">
      <h2>Before you go</h2>
      <dl className="rows facts">
        {area(r) && (
          <div>
            <dt>Address</dt>
            <dd>
              {[r.address?.street, r.address?.city, r.address?.state, r.address?.pincode].filter(Boolean).join(', ')}
              <br />
              <a className="link" href={directionsHref(r)} target="_blank" rel="noreferrer">
                Get directions
              </a>
            </dd>
          </div>
        )}
        {hours.length > 0 && (
          <div>
            <dt>Hours</dt>
            <dd>
              <ul>
                {hours.map((h) => (
                  <li key={h.day}>
                    <span>{cap(h.day.slice(0, 3))}</span> {h.isOpen ? h.slots.map((s) => `${clock(s.open)} to ${clock(s.close)}`).join(', ') || 'Open' : 'Closed'}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {r.contact?.phone && (
          <div>
            <dt>Phone</dt>
            <dd>
              <a href={`tel:${r.contact.phone.replace(/\s/g, '')}`}>{r.contact.phone}</a>
            </dd>
          </div>
        )}
        {r.amenities && r.amenities.length > 0 && (
          <div>
            <dt>Good to know</dt>
            <dd>{r.amenities.map(cap).join(', ')}</dd>
          </div>
        )}
        {offers.length > 0 && (
          <div>
            <dt>Offers</dt>
            <dd>
              {offers.map((o) => (
                <p key={o._id}>
                  <strong>{[offerValue(o), o.title].filter(Boolean).join(', ')}</strong>
                  {o.description && <> {o.description}.</>}
                  {o.code && (
                    <>
                      {' '}
                      Code <b>{o.code}</b>.
                    </>
                  )}
                </p>
              ))}
            </dd>
          </div>
        )}
        {r.bookingSettings?.cancellationPolicy && (
          <div>
            <dt>Cancelling</dt>
            <dd>{r.bookingSettings.cancellationPolicy}</dd>
          </div>
        )}
      </dl>
    </Room>
  )
}

function Menu({ categories }: { categories: MenuCategory[] }) {
  const [diet, setDiet] = useState<'all' | 'veg'>('all')
  // dishes with a photo appear on the table in the scene as you reach them
  const pictured = useMemo(() => categories.flatMap((c) => c.items).filter((i) => i.image?.url), [categories])
  useEffect(() => dishStore.set({ photos: pictured.map((i) => sameOrigin(i.image!.url!)), active: 0 }), [pictured])
  const show = (item: MenuItem) => {
    const i = pictured.indexOf(item)
    if (i >= 0) dishStore.set({ active: i })
  }
  const shown = categories.map((c) => ({ ...c, items: c.items.filter((i) => diet === 'all' || i.isVeg) })).filter((c) => c.isAvailable !== false && c.items.length)
  return (
    <section id="menu" className="card-section">
      <div className="paper menu-card">
        <div className="menu-card__head">
          <h2>Menu</h2>
          <label className="check">
            <input type="checkbox" checked={diet === 'veg'} onChange={(e) => setDiet(e.target.checked ? 'veg' : 'all')} /> Vegetarian only
          </label>
        </div>
        {!shown.length && <p>No vegetarian dishes are marked on this menu.</p>}
        {shown.map((c) => (
          <div key={c._id} className="menu-card__part">
            <h3>{c.name}</h3>
            <ul>
              {c.items.map((item) => (
                <li key={item._id} data-off={item.isAvailable === false} onPointerEnter={() => show(item)}>
                  {item.image?.url && (
                    <button type="button" aria-label={`Show ${item.name} on the table`} onClick={() => show(item)} onFocus={() => show(item)}>
                      <img src={sameOrigin(item.image.url)} alt="" loading="lazy" width={64} height={64} />
                    </button>
                  )}
                  <div>
                    <strong>{item.name}</strong>
                    <small>{[item.isVeg ? 'Veg' : 'Non-veg', item.isSpicy && 'spicy', item.isPopular && 'popular', item.isAvailable === false && 'not available today'].filter(Boolean).join(', ')}</small>
                    {item.description && <p>{item.description}</p>}
                  </div>
                  <span className="menu-card__price">
                    {item.discountPrice && item.discountPrice < item.price ? (
                      <>
                        <s aria-label={`Usually ${rupees(item.price)}`}>{rupees(item.price)}</s> {rupees(item.discountPrice)}
                      </>
                    ) : (
                      rupees(item.price)
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Reviews({ r }: { r: Restaurant }) {
  const [list, setList] = useState<Review[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  useEffect(() => {
    const ctrl = new AbortController()
    getReviews(r._id, page, ctrl.signal)
      .then((d) => {
        setList((old) => (page === 1 ? d.reviews : [...old, ...d.reviews]))
        setTotal(d.total)
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
    return () => ctrl.abort()
  }, [r._id, page])

  return (
    <section id="reviews" className="room room--right reviews">
      <div className="room__col">
        <h2>What diners say</h2>
        {error ? <p className="lead">{error}</p> : !total && <p className="lead">No reviews yet. Diners can leave one after their meal.</p>}
        <ul className="rows">
          {list.map((v) => (
            <li key={v._id}>
              <span className="stars" aria-label={`${v.rating} out of 5`}>
                {Array.from({ length: Math.round(v.rating) }, (_, i) => (
                  <IconStar key={i} size={16} />
                ))}
              </span>
              <blockquote>{v.comment || v.title}</blockquote>
              <p>
                {v.customer?.name ?? 'A Hungora diner'}, {new Date(v.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </p>
              {v.ownerReply?.text && <p>Reply from {r.name}: {v.ownerReply.text}</p>}
            </li>
          ))}
        </ul>
        {list.length < total && (
          <div className="actions">
            <button type="button" className="btn btn-ghost" onClick={() => setPage((p) => p + 1)}>
              More reviews
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
