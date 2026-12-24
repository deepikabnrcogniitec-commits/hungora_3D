import { ApiError } from './http'
import { authed, sessionStore } from './session'

export type Booking = {
  _id: string
  bookingId: string
  restaurant: { _id: string; name: string; address?: { street?: string; city?: string } } | null
  table?: { _id: string; name: string; number: number; capacity: number } | null
  date: string
  time: string
  guests: number
  status: 'held' | 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no-show' | 'rescheduled'
  totalAmount: number
  isPaid: boolean
  paymentMethod: string
}
export type NewBooking = {
  restaurantId: string
  branchId?: string
  tableId?: string
  date: string
  time: string
  guests: number
  specialRequest?: string
  occasion?: string
  couponCode?: string
  depositAmount: number
  paymentMethod: 'razorpay' | 'wallet' | 'cash'
}

/**
 * Creates the booking. The backend refuses (409) if someone else has taken the table for that time.
 *
 * /bookings/hold is not used on purpose: the backend has no job that ends a hold after its five minutes,
 * so a visitor who closed the page would leave the table blocked for good.
 */
export const createBooking = (b: NewBooking) => authed<{ booking: Booking }>('/bookings', { method: 'POST', body: { ...b, bookingSource: 'web' } }).then((r) => r.data.booking)

export const myBookings = (page: number, signal?: AbortSignal) =>
  authed<{ bookings: Booking[] }>(`/bookings/my?page=${page}&limit=10`, { signal }).then((r) => ({ bookings: r.data.bookings, total: r.meta?.pagination?.total ?? r.data.bookings.length }))
export const cancelBooking = (id: string) => authed(`/bookings/${id}/cancel`, { method: 'PATCH', body: { reason: 'Cancelled by guest on the website' } })

export const checkCoupon = (code: string, restaurantId: string, guests: number, amount: number) =>
  authed<{ discountBreakup: { total: number } }>('/offers/validate-coupon', { method: 'POST', body: { code, restaurantId, guests, amount } }).then((r) => r.data.discountBreakup.total)

export const walletBalance = () => authed<{ wallet?: { balance?: number }; balance?: number }>('/payments/wallet').then((r) => r.data.wallet?.balance ?? r.data.balance ?? 0)

export class PaymentCancelled extends Error {}

type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
type RazorpayWindow = { Razorpay?: new (o: object) => { open: () => void } }

const loadRazorpay = () =>
  new Promise<void>((ok, fail) => {
    if ((window as RazorpayWindow).Razorpay) return ok()
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => ok()
    s.onerror = () => {
      s.remove()
      fail(new ApiError('The payment window could not open. Check your connection and try again.', 0))
    }
    document.head.append(s)
  })

/** Pays a booking's deposit, by Razorpay or from the Hungora wallet. The backend checks the payment before marking it paid. */
export async function payDeposit(b: Booking, method: 'razorpay' | 'wallet', restaurantName: string) {
  if (method === 'wallet') return void (await authed('/payments/wallet/pay', { method: 'POST', body: { bookingId: b._id, amount: b.totalAmount } }))
  await loadRazorpay()
  const { data: order } = await authed<{ orderId: string; amount: number; currency: string; key: string }>('/payments/create-order', { method: 'POST', body: { bookingId: b._id, amount: b.totalAmount } })
  const user = sessionStore.get().user
  const paid = await new Promise<RazorpayResult>((ok, fail) => {
    const Checkout = (window as RazorpayWindow).Razorpay!
    new Checkout({
      key: order.key,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Hungora',
      description: `Booking deposit, ${restaurantName}`,
      prefill: { name: user?.name, email: user?.email, contact: user?.phone },
      theme: { color: '#0C2F4E' },
      handler: ok,
      modal: { ondismiss: () => fail(new PaymentCancelled()) },
    }).open()
  })
  await authed('/payments/verify', {
    method: 'POST',
    body: { razorpayOrderId: paid.razorpay_order_id, razorpayPaymentId: paid.razorpay_payment_id, razorpaySignature: paid.razorpay_signature, bookingId: b._id },
  })
}
