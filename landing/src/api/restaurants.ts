import { request, sameOrigin } from './http'

export type Restaurant = {
  _id: string
  slug?: string
  name: string
  description?: string
  cuisine: string[]
  priceRange?: string
  costForTwo?: number
  images: { url: string; isPrimary?: boolean }[]
  logo?: { url?: string }
  contact?: { phone?: string; email?: string; website?: string }
  address?: { street?: string; city?: string; state?: string; pincode?: string }
  location?: { coordinates?: [number, number] }
  operatingHours?: { day: string; isOpen: boolean; slots: { open: string; close: string }[] }[]
  amenities?: string[]
  averageRating: number
  totalReviews: number
  isFeatured?: boolean
  createdAt?: string
  bookingSettings?: { maxGuestsPerBooking?: number; advanceBookingDays?: number; minAdvanceBookingHours?: number; depositRequired?: boolean; depositAmount?: number; cancellationPolicy?: string }
}

export type MenuItem = { _id: string; name: string; description?: string; category?: string; price: number; discountPrice?: number; isVeg?: boolean; isSpicy?: boolean; isPopular?: boolean; isAvailable?: boolean; image?: { url?: string } }
export type MenuCategory = { _id: string; name: string; isAvailable?: boolean; items: MenuItem[] }
export type Review = { _id: string; rating: number; title?: string; comment: string; createdAt: string; customer?: { name?: string }; ownerReply?: { text?: string }; isVerified?: boolean }
export type Offer = { _id: string; title: string; description?: string; type: string; discountValue?: number; maxDiscount?: number; code?: string; applicableTo?: string[]; terms?: string }
export type Table = { _id: string; branch?: string; name: string; number: number; capacity: number; type: 'indoor' | 'outdoor' | 'booth' | 'bar' | 'private'; floor?: string; position?: string; features?: string[]; isAvailable: boolean }
export type Availability = { tables: Table[]; availableSlots: string[]; bookedSlots?: string[] }

export type Filters = { q: string; cuisine: string; city: string; price: string; rating: string; sort: string; page: number }

const PAGE = 12

const matches = (r: Restaurant, f: Filters) =>
  (!f.city || (r.address?.city ?? '').toLowerCase() === f.city.toLowerCase()) && (!f.price || r.priceRange === f.price) && (!f.rating || r.averageRating >= Number(f.rating))

/**
 * The backend has two list endpoints. The main list filters by city, price and rating but has no text search.
 * /search matches text and cuisine but ignores those filters. When a visitor uses both, every match is fetched
 * from /search and the filters are applied here, so the results and the count are always right.
 */
export async function listRestaurants(f: Filters, signal?: AbortSignal) {
  // the backend reads the text as a pattern, so symbols like ( or + must be escaped
  const q = f.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const text = Boolean(q || f.cuisine)
  const get = async (page: number, limit: number) => {
    const p = new URLSearchParams({ page: String(page), limit: String(limit) })
    if (f.sort) p.set('sortBy', f.sort)
    if (f.cuisine) p.set('cuisine', f.cuisine)
    if (q) p.set('q', q)
    if (!text) {
      if (f.city) p.set('city', f.city)
      if (f.price) p.set('priceRange', f.price)
      if (f.rating) p.set('rating', f.rating)
    }
    const res = await request<{ restaurants: Restaurant[] }>(`/restaurants${text ? '/search' : ''}?${p}`, { signal })
    return { restaurants: res.data.restaurants, total: res.meta?.pagination?.total ?? res.data.restaurants.length }
  }

  // Always asks from the start: the backend's order can change between pages when values tie, which repeats some
  // restaurants and skips others.
  if (!text || !(f.city || f.price || f.rating || f.sort === 'newest')) return get(1, PAGE * f.page)

  const all = new Map<string, Restaurant>()
  for (let page = 1; ; page++) {
    const r = await get(page, 100)
    r.restaurants.forEach((x) => all.set(x._id, x))
    if (page * 100 >= r.total || !r.restaurants.length) break
  }
  const found = [...all.values()].filter((r) => matches(r, f))
  if (f.sort === 'newest') found.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
  return { restaurants: found.slice(0, f.page * PAGE), total: found.length }
}

export const featuredRestaurants = (signal?: AbortSignal) => request<{ restaurants: Restaurant[] }>('/restaurants/featured', { signal }).then((r) => r.data.restaurants)
export const trendingRestaurants = (signal?: AbortSignal) => request<{ restaurants: Restaurant[] }>('/restaurants/trending', { signal }).then((r) => r.data.restaurants)
export const restaurantCities = (signal?: AbortSignal) => request<{ cities: string[] }>('/restaurants/cities', { signal }).then((r) => r.data.cities)
export const getRestaurant = (key: string, signal?: AbortSignal) => request<{ restaurant: Restaurant }>(`/restaurants/${encodeURIComponent(key)}`, { signal }).then((r) => r.data.restaurant)

export const photo = (r: Pick<Restaurant, 'images' | 'logo'>) => {
  const url = (r.images?.find((i) => i.isPrimary) ?? r.images?.[0])?.url
  return url ? sameOrigin(url) : undefined
}
export const restaurantHref = (r: Restaurant) => `/restaurant?r=${encodeURIComponent(r.slug || r._id)}`
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`
export const area = (r: Restaurant) => [r.address?.street, r.address?.city].filter(Boolean).join(', ')

const of = (id: string, what: string) => `/restaurants/${encodeURIComponent(id)}/${what}`
export const getMenu = (id: string, signal?: AbortSignal) => request<{ menu: { categories: MenuCategory[] } | null }>(of(id, 'menu'), { signal }).then((r) => r.data.menu?.categories ?? [])
export const getReviews = (id: string, page: number, signal?: AbortSignal) =>
  request<{ reviews: Review[]; stats?: { averageRating: number; totalReviews: number } }>(`${of(id, 'reviews')}?page=${page}&limit=6`, { signal }).then((r) => ({ reviews: r.data.reviews, total: r.meta?.pagination?.total ?? r.data.reviews.length }))
export const getOffers = (id: string, signal?: AbortSignal) => request<{ offers: Offer[] }>(`/offers/restaurant/${encodeURIComponent(id)}`, { signal }).then((r) => r.data.offers)
/** Every table for a date. Asking for one guest returns the whole room; tables too small for the party are marked on the page. */
export const getAvailability = (id: string, date: string, signal?: AbortSignal) => request<Availability>(`${of(id, 'availability')}?date=${date}&guests=1`, { signal }).then((r) => r.data)

export const bookHref = (r: Pick<Restaurant, '_id' | 'slug'>) => `/book?r=${encodeURIComponent(r.slug || r._id)}`
export const directionsHref = (r: Restaurant) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([r.name, r.address?.street, r.address?.city].filter(Boolean).join(', '))}`
