import { useEffect, useState } from 'react'
import SignIn from './SignIn'
import { cancelBooking, myBookings, payDeposit, PaymentCancelled, type Booking } from '../api/bookings'
import { rupees } from '../api/restaurants'
import { logout, sessionStore } from '../api/session'
import { longDate } from '../lib/when'

const STATUS: Record<Booking['status'], string> = {
  held: 'On hold',
  pending: 'Waiting for the restaurant',
  confirmed: 'Confirmed',
  seated: 'Seated',
  completed: 'Completed',
  cancelled: 'Cancelled',
  'no-show': 'Missed',
  rescheduled: 'Rescheduled',
}
const live = (b: Booking) => ['held', 'pending', 'confirmed'].includes(b.status)

export default function MyBookings() {
  const user = sessionStore.use((s) => s.user)
  return (
    <section id="bookings" className="card-section">
      <div className="paper confirm">
        <h1>My bookings</h1>
        {user ? <List key={user._id} /> : <SignIn title="h2" />}
      </div>
    </section>
  )
}

function List() {
  const user = sessionStore.use((s) => s.user)
  const [list, setList] = useState<Booking[] | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [asking, setAsking] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    const ctrl = new AbortController()
    myBookings(page, ctrl.signal)
      .then((d) => {
        setList((old) => (page === 1 ? d.bookings : [...(old ?? []), ...d.bookings]))
        setTotal(d.total)
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
    return () => ctrl.abort()
  }, [page])

  const run = async (b: Booking, work: () => Promise<unknown>, patch: Partial<Booking>) => {
    setBusy(b._id)
    setError('')
    try {
      await work()
      setList((l) => l && l.map((x) => (x._id === b._id ? { ...x, ...patch } : x)))
    } catch (e) {
      if (!(e instanceof PaymentCancelled)) setError((e as Error).message)
    } finally {
      setBusy('')
      setAsking('')
    }
  }

  return (
    <>
      <p className="confirm__who">
        Signed in as {user?.name && user.name !== 'User' ? user.name : (user?.phone ?? user?.email)}.{' '}
        <button type="button" onClick={logout}>
          Sign out
        </button>
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!list && !error && <p role="status">Fetching your bookings.</p>}
      {list && !list.length && (
        <>
          <p>You have no bookings yet.</p>
          <div className="actions">
            <a className="btn btn-primary" href="/restaurants">
              Find a table
            </a>
          </div>
        </>
      )}
      <ul className="bookings">
        {list?.map((b) => (
          <li key={b._id} data-off={!live(b)}>
            <h2>{b.restaurant?.name ?? 'Restaurant'}</h2>
            <p>
              {longDate(b.date)}, {b.time}, for {b.guests}
              {b.table ? `. Table ${b.table.name || b.table.number}` : ''}. Booking {b.bookingId}.
            </p>
            <p>
              <strong>{STATUS[b.status]}</strong>
              {b.isPaid && `, ${rupees(b.totalAmount)} deposit paid`}
            </p>
            {live(b) && (
              <div className="bookings__do">
                {!b.isPaid && b.totalAmount > 0 && b.paymentMethod !== 'cash' && (
                  <button type="button" className="btn btn-primary" disabled={busy === b._id} onClick={() => run(b, () => payDeposit(b, b.paymentMethod === 'wallet' ? 'wallet' : 'razorpay', b.restaurant?.name ?? 'Hungora'), { isPaid: true })}>
                    Pay {rupees(b.totalAmount)} deposit
                  </button>
                )}
                {asking === b._id ? (
                  <>
                    <button type="button" className="btn btn-primary" disabled={busy === b._id} onClick={() => run(b, () => cancelBooking(b._id), { status: 'cancelled' })}>
                      Yes, cancel it
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => setAsking('')}>
                      Keep it
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn btn-ghost" onClick={() => setAsking(b._id)}>
                    Cancel booking
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {list && list.length < total && (
        <button type="button" className="btn btn-ghost" onClick={() => setPage((p) => p + 1)}>
          Older bookings
        </button>
      )}
    </>
  )
}
