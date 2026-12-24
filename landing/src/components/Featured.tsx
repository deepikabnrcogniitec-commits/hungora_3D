import { useEffect, useState } from 'react'
import Room from './Room'
import { IconArrowRight, IconStar } from './Icons'
import { area, featuredRestaurants, photo, restaurantHref, rupees, trendingRestaurants, type Restaurant } from '../api/restaurants'
import { featuredStore } from '../three/featuredStore'

/** Restaurants the Hungora team has featured, straight from the backend. Hidden while there are none. */
export default function Featured() {
  const [list, setList] = useState<Restaurant[]>([])
  const active = featuredStore.use((s) => s.active)

  useEffect(() => {
    const ctrl = new AbortController()
    featuredRestaurants(ctrl.signal)
      .then((r) => (r.length ? r : trendingRestaurants(ctrl.signal)))
      .then((r) => {
        const top = r.slice(0, 5)
        setList(top)
        featuredStore.set({ photos: top.map(photo) })
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  if (!list.length) return null
  const r = list[Math.min(active, list.length - 1)]
  return (
    <Room id="featured" side="right" className="featured">
      <h2>Tables worth booking</h2>
      <ul className="featured__list">
        {list.map((item, i) => (
          <li key={item._id}>
            <a href={restaurantHref(item)} data-active={i === active} onPointerEnter={() => featuredStore.set({ active: i })} onFocus={() => featuredStore.set({ active: i })}>
              <strong>{item.name}</strong>
              <span>
                {item.cuisine?.slice(0, 2).join(', ')}
                {item.averageRating > 0 && (
                  <>
                    <IconStar size={14} /> {item.averageRating.toFixed(1)}
                  </>
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="featured__more">
        {area(r)}
        {r.costForTwo ? `. ${rupees(r.costForTwo)} for two` : ''}
      </p>
      <div className="actions">
        <a className="btn btn-primary" href="/restaurants">
          See all restaurants <IconArrowRight size={18} />
        </a>
      </div>
    </Room>
  )
}
