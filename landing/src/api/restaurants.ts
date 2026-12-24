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
  bookingSettings?: { maxGuestsPerBooking?: number; advanceBookingDays?: number; minAdvanceBookingHours?: number; depositRequired?: boolean; depositAmount?: number; cancellationPolicy?: string }
}

export type MenuItem = { _id: string; name: string; description?: string; category?: string; price: number; discountedPrice?: number; isVeg?: boolean; isAvailable?: boolean; images?: { url: string }[]; image?: { url?: string } | string }
export type Review = { _id: string; rating: number; title?: string; comment: string; createdAt: string; customer?: { name?: string }; ownerReply?: { text?: string }; isVerified?: boolean }
export type Offer = { _id: string; title: string; description?: string; type: string; discountValue?: number; maxDiscount?: number; code?: string; applicableTo?: string[]; terms?: string }
export type Table = { _id: string; name: string; number: number; capacity: number; type: 'indoor' | 'outdoor' | 'booth' | 'bar' | 'private'; floor?: string; position?: string; features?: string[]; isAvailable: boolean }
export type Availability = { tables: Table[]; availableSlots: string[]; bookedSlots?: string[] }

export type Filters = { q: string; cuisine: string; city: string; price: string; rating: string; sort: string; page: number }

const PAGE = 12

/**
 * The backend has two list endpoints: /search matches free text, / has the city, price and rating filters.
 * Free text goes to /search; everything else to the main list.
 */
export async function listRestaurants(f: Filters, signal?: AbortSignal) {
  const p = new URLSearchParams({ page: String(f.page), limit: String(PAGE) })
  if (f.sort) p.set('sortBy', f.sort)
  if (f.cuisine) p.set('cuisine', f.cuisine)
  if (f.q) p.set('q', f.q)
  if (f.city) p.set('city', f.city)
  if (f.price) p.set('priceRange', f.price)
  if (f.rating) p.set('rating', f.rating)
  const free = f.q || f.cuisine
  const res = await request<{ restaurants: Restaurant[] }>(`/restaurants${free ? '/search' : ''}?${p}`, { signal })
  return { restaurants: res.data.restaurants, total: res.meta?.pagination?.total ?? res.data.restaurants.length, perPage: PAGE }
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
