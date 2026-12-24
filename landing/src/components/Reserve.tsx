import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { IconArrowRight, IconCheck, IconMinus, IconPlus } from './Icons'
import SignIn from './SignIn'
import { ApiError } from '../api/http'
import { getAvailability, restaurantHref, rupees, type Restaurant, type Table } from '../api/restaurants'
import { checkCoupon, createBooking, payDeposit, PaymentCancelled, walletBalance, type Booking } from '../api/bookings'
import { logout, sessionStore } from '../api/session'
import { seatingStore, tableState } from '../three/seating'
import { bookable, closedOn, isoDate, longDate, minutes, nextDays } from '../lib/when'

const AREAS: [string, string][] = [['outdoor', 'Outdoors'], ['indoor', 'Indoors'], ['booth', 'Booths'], ['bar', 'At the bar'], ['private', 'Private']]
const OCCASIONS = [['birthday', 'Birthday'], ['anniversary', 'Anniversary'], ['date', 'Date night'], ['family', 'Family'], ['business', 'Business'], ['other', 'Something else']]
const seatsOf = (t: Table) => `${t.capacity} ${t.capacity === 1 ? 'seat' : 'seats'}`

/** Booking: when, which table, confirm. Tables, times and prices all come from the backend. */
export default function Reserve({ restaurant: r, error }: { restaurant: Restaurant | null; error: string }) {
  const user = sessionStore.use((s) => s.user)
  const { tables, guests, selected } = seatingStore.use((s) => s)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [booking, setBooking] = useState<Booking | null>(null)
  const latest = useRef(0)
  const chose = useRef(false)

  const days = useMemo(() => (r ? nextDays(Math.min(60, Math.max(1, r.bookingSettings?.advanceBookingDays ?? 30))) : []), [r])
  useEffect(() => {
    const first = r && days.find((d) => !closedOn(r, d))
    if (first) setDate((old) => old || isoDate(first))
  }, [r, days])

  const refresh = useCallback(async () => {
    if (!r || !date) return
    const mine = ++latest.current
    setLoading(true)
    setLoadError('')
    try {
      const a = await getAvailability(r._id, date)
      if (mine !== latest.current) return
      setSlots(a.availableSlots)
      const keep = a.tables.some((t) => t._id === seatingStore.get().selected && t.isAvailable)
      seatingStore.set({ tables: a.tables, ...(keep ? null : { selected: '' }) })
    } catch (e) {
      if (mine === latest.current) setLoadError((e as Error).message)
    } finally {
      if (mine === latest.current) setLoading(false)
    }
  }, [r, date])
  useEffect(() => void refresh(), [refresh])

  const open = useMemo(() => (r && date ? slots.filter((s) => bookable(r, date, s)) : []), [r, date, slots])
  useEffect(() => {
    if (time && !open.includes(time)) setTime('')
  }, [open, time])
  // start on the first day that still has times, unless the guest has picked a day
  useEffect(() => {
    if (!r || chose.current || !slots.length || open.length) return
    const next = days.find((d) => isoDate(d) > date && slots.some((s) => bookable(r, isoDate(d), s)))
    if (next) setDate(isoDate(next))
  }, [r, days, date, slots, open])

  if (!r)
    return (
      <section id="when" className="room room--left page-top">
        <div className="room__col" role={error ? 'alert' : 'status'}>
          <h1>{error ? 'No table here' : 'Setting the room'}</h1>
          {error && (
            <>
              <p className="lead">{error}</p>
              <div className="actions">
                <a className="btn btn-primary" href="/restaurants">
                  See all restaurants <IconArrowRight size={18} />
                </a>
              </div>
            </>
          )}
        </div>
      </section>
    )

  const maxGuests = r.bookingSettings?.maxGuestsPerBooking || 20
  const setGuests = (n: number) => {
    const g = Math.min(maxGuests, Math.max(1, n))
    const t = tables.find((x) => x._id === selected)
    seatingStore.set({ guests: g, ...(t && t.capacity < g ? { selected: '' } : null) })
  }
  const table = tables.find((t) => t._id === selected)
  const meals: [string, string[]][] = [
    ['Lunch', slots.filter((s) => (minutes(s) ?? 0) < 17 * 60)],
    ['Dinner', slots.filter((s) => (minutes(s) ?? 0) >= 17 * 60)],
  ]

  if (booking) return <Done r={r} booking={booking} table={table} setBooking={setBooking} />

  return (
    <>
      <section id="when" className="room room--left page-top when">
        <div className="room__col">
          <a className="link" href={restaurantHref(r)}>
            {r.name}
          </a>
          <h1>Book a table</h1>

          <fieldset className="chips chips--days">
            <legend>Day</legend>
            <div>
              {days.map((d) => {
                const iso = isoDate(d)
                const closed = closedOn(r, d)
                return (
                  <label key={iso}>
                    <input type="radio" name="date" checked={iso === date} disabled={closed} onChange={() => { chose.current = true; setDate(iso) }} aria-label={`${longDate(iso)}${closed ? ', closed' : ''}`} />
                    <span>
                      <small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
                      {d.getDate()}
                      <small>{closed ? 'Closed' : d.toLocaleDateString('en-IN', { month: 'short' })}</small>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="stepper" role="group" aria-label="Guests">
            <span>Guests</span>
            <button type="button" aria-label="One guest fewer" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}>
              <IconMinus size={18} />
            </button>
            <output aria-live="polite">{guests}</output>
            <button type="button" aria-label="One more guest" disabled={guests >= maxGuests} onClick={() => setGuests(guests + 1)}>
              <IconPlus size={18} />
            </button>
          </div>

          {meals.map(
            ([meal, times]) =>
              times.length > 0 && (
                <fieldset className="chips" key={meal}>
                  <legend>{meal}</legend>
                  <div>
                    {times.map((t) => (
                      <label key={t}>
                        <input type="radio" name="time" checked={t === time} disabled={!open.includes(t)} onChange={() => setTime(t)} />
                        <span>{t}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ),
          )}
          {!loading && !loadError && open.length > 0 && <p className="seats__note">Nothing is booked until you confirm on the last step.</p>}
          {!loading && !loadError && !open.length && <p className="lead">No times are left on this day. Please choose another.</p>}
          {loadError && (
            <div className="notice" role="alert">
              <p>{loadError}</p>
              <button type="button" className="btn btn-ghost" onClick={refresh}>
                Try again
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="table" className="room room--right seats">
        <div className="room__col">
          <h2>Choose your table</h2>
          <p className="lead">
            {date && longDate(date)}
            {time && `, ${time}`}, for {guests}.
          </p>
          {notice && (
            <p className="notice" role="alert">
              {notice}
            </p>
          )}
          {tables.length === 0 ? (
            !loading && !loadError && <p className="lead">{r.name} has not added its table plan yet. Book now and they will seat you.</p>
          ) : (
            <>
              <p className="seats__key">
                <i className="key key--free" /> Free <i className="key key--off" /> Booked that day, or too small for {guests}
              </p>
              <div className="seats__list" role="radiogroup" aria-label="Tables" data-busy={loading}>
                <label className="seat">
                  <input type="radio" name="table" checked={!selected} onChange={() => seatingStore.set({ selected: '' })} />
                  <span>
                    <strong>Any table</strong> <small>The restaurant will choose for you</small>
                  </span>
                </label>
                {AREAS.map(([type, name]) => {
                  const here = tables.filter((t) => t.type === type).sort((a, b) => a.number - b.number)
                  if (!here.length) return null
                  return (
                    <div key={type} className="seats__area">
                      <h3>{name}</h3>
                      {here.map((t) => {
                        const state = tableState(t, guests)
                        return (
                          <label key={t._id} className="seat" onPointerEnter={() => seatingStore.set({ hover: t._id })} onPointerLeave={() => seatingStore.set({ hover: '' })}>
                            <input type="radio" name="table" checked={t._id === selected} disabled={state !== 'free'} onChange={() => seatingStore.set({ selected: t._id })} />
                            <span>
                              <strong>{t.name && t.name !== String(t.number) ? t.name : `Table ${t.number}`}</strong>{' '}
                              <small>
                                {[seatsOf(t), t.position === 'window' && 'by the window', t.floor && t.floor !== 'Ground' && `${t.floor} floor`, state === 'booked' && 'booked', state === 'small' && 'too small'].filter(Boolean).join(', ')}
                              </small>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              <p className="seats__note">The room is an illustration. Table numbers, sizes and availability come from {r.name}.</p>
            </>
          )}
        </div>
      </section>

      <SoFar date={date} time={time} guests={guests} table={table} />

      <section id="confirm" className="card-section">
        <div className="paper confirm">
          <h2>Confirm your table</h2>
          <dl className="confirm__facts">
            <div><dt>Restaurant</dt><dd>{r.name}</dd></div>
            <div><dt>When</dt><dd>{date ? longDate(date) : 'Not chosen'}{time ? `, ${time}` : ''}</dd></div>
            <div><dt>Guests</dt><dd>{guests}</dd></div>
            <div><dt>Table</dt><dd>{table ? `${table.name || table.number}, ${seatsOf(table)}` : 'Any table'}</dd></div>
          </dl>
          {!time ? (
            <a className="btn btn-primary" href="#when">
              Pick a day and time
            </a>
          ) : !user ? (
            <>
              <p>Sign in to finish. It is the same account as the Hungora app.</p>
              <SignIn />
            </>
          ) : (
            <Finish
              r={r}
              date={date}
              time={time}
              guests={guests}
              table={table}
              onBooked={setBooking}
              onTaken={(message) => {
                setNotice(`${message}. Please choose another table or time.`)
                seatingStore.set({ selected: '' })
                refresh()
                document.getElementById('table')?.scrollIntoView()
              }}
            />
          )}
        </div>
      </section>
    </>
  )
}

/** A strip that follows the guest through the page: what is chosen so far, and the next step. */
function SoFar({ date, time, guests, table }: { date: string; time: string; guests: number; table?: Table }) {
  const [at, setAt] = useState('when')
  useEffect(() => {
    const watch = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setAt(e.target.id)), { rootMargin: '-50% 0px -49% 0px' })
    ;['when', 'table', 'confirm'].forEach((id) => {
      const el = document.getElementById(id)
      if (el) watch.observe(el)
    })
    return () => watch.disconnect()
  }, [])
  const day = date ? new Date(`${date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Choose a day'
  const next = !time ? '#when' : at === 'when' ? '#table' : '#confirm'
  return (
    <nav className="sofar" aria-label="Your booking so far" data-hide={at === 'confirm'}>
      <ol>
        <li>
          <a href="#when" aria-current={at === 'when' ? 'step' : undefined}>
            <small>{time ? day : 'When'}</small>
            <strong>{time || day}</strong>
          </a>
        </li>
        <li>
          <a href="#when">
            <small>Guests</small>
            <strong>{guests}</strong>
          </a>
        </li>
        <li>
          <a href="#table" aria-current={at === 'table' ? 'step' : undefined}>
            <small>Table</small>
            <strong>{table ? table.name || table.number : 'Any table'}</strong>
          </a>
        </li>
      </ol>
      <a className="btn" href={next} aria-disabled={!time && at === 'when'}>
        {!time ? 'Pick a time' : at === 'when' ? 'Choose your table' : 'Continue'}
      </a>
    </nav>
  )
}

type FinishProps = { r: Restaurant; date: string; time: string; guests: number; table?: Table; onBooked: (b: Booking) => void; onTaken: (message: string) => void }

function Finish({ r, date, time, guests, table, onBooked, onTaken }: FinishProps) {
  const user = sessionStore.use((s) => s.user)
  const deposit = r.bookingSettings?.depositRequired ? (r.bookingSettings.depositAmount ?? 0) : 0
  const [occasion, setOccasion] = useState('')
  const [request, setRequest] = useState('')
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState<{ code: string; off: number } | null>(null)
  const [couponError, setCouponError] = useState('')
  const [wallet, setWallet] = useState(0)
  const [method, setMethod] = useState<'razorpay' | 'wallet'>('razorpay')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const due = Math.max(0, deposit - (coupon?.off ?? 0))

  useEffect(() => {
    if (deposit) walletBalance().then(setWallet).catch(() => {})
  }, [deposit])

  const apply = async () => {
    setCouponError('')
    try {
      setCoupon({ code: code.trim().toUpperCase(), off: await checkCoupon(code.trim(), r._id, guests, deposit) })
    } catch (e) {
      setCoupon(null)
      setCouponError((e as Error).message)
    }
  }

  const confirm = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const booking = await createBooking({
        restaurantId: r._id,
        branchId: table?.branch,
        tableId: table?._id,
        date,
        time,
        guests,
        occasion: occasion || undefined,
        specialRequest: request.trim() || undefined,
        couponCode: coupon?.code,
        depositAmount: deposit,
        paymentMethod: deposit ? method : 'cash',
      })
      onBooked(booking)
    } catch (e) {
      const err = e as ApiError
      if (err.status === 409) onTaken(err.message)
      else setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="confirm__who">
        Booking as {user?.name && user.name !== 'User' ? user.name : (user?.phone ?? user?.email)}.{' '}
        <button type="button" onClick={logout}>
          Sign out
        </button>
      </p>
      <div className="fields">
        <label className="field full">
          <span>Occasion <em>(optional)</em></span>
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
            <option value="">None</option>
            {OCCASIONS.map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="field full">
          <span>Anything the restaurant should know? <em>(optional)</em></span>
          <textarea rows={3} maxLength={500} value={request} onChange={(e) => setRequest(e.target.value)} placeholder="A high chair, an allergy, a quiet corner" />
        </label>
        {deposit > 0 && (
          <>
            <div className="field full">
              <label htmlFor="coupon">Offer code <em>(optional)</em></label>
              <div className="confirm__code">
                <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value); setCoupon(null) }} autoCapitalize="characters" />
                <button type="button" className="btn btn-ghost" disabled={!code.trim()} onClick={apply}>
                  Apply
                </button>
              </div>
              {couponError && <small role="alert">{couponError}</small>}
              {coupon && <p role="status">{rupees(coupon.off)} off the deposit.</p>}
            </div>
            <fieldset className="full confirm__pay">
              <legend>Pay the {rupees(due)} deposit with</legend>
              <label className="check">
                <input type="radio" name="pay" checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} /> UPI, card or net banking
              </label>
              <label className="check">
                <input type="radio" name="pay" checked={method === 'wallet'} disabled={wallet < due} onChange={() => setMethod('wallet')} /> Hungora Wallet, {rupees(wallet)} available
              </label>
            </fieldset>
          </>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="btn btn-primary" disabled={busy} onClick={confirm}>
        {busy ? 'Booking your table' : due ? `Book and pay ${rupees(due)}` : 'Book this table'}
      </button>
      {r.bookingSettings?.cancellationPolicy && <p className="confirm__policy">{r.bookingSettings.cancellationPolicy}.</p>}
    </div>
  )
}

/** Booked. If a deposit is due it is collected here, and can be tried again if the payment does not go through. */
function Done({ r, booking, table, setBooking }: { r: Restaurant; booking: Booking; table?: Table; setBooking: (b: Booking) => void }) {
  const due = !booking.isPaid && booking.paymentMethod !== 'cash' && booking.totalAmount > 0
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const started = useRef(false)

  const pay = async () => {
    setBusy(true)
    setMessage('')
    try {
      await payDeposit(booking, booking.paymentMethod === 'wallet' ? 'wallet' : 'razorpay', r.name)
      setBooking({ ...booking, isPaid: true })
    } catch (e) {
      setMessage(e instanceof PaymentCancelled ? 'The payment was closed. Your booking is saved; pay the deposit to secure it.' : (e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (due && !started.current) {
      started.current = true
      pay()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="confirm" className="card-section">
      <div className="paper confirm" role="status">
        {!due && <IconCheck size={40} />}
        <h2>{due ? 'One step left' : 'Your table is requested'}</h2>
        <p>
          {due
            ? `Pay the ${rupees(booking.totalAmount)} deposit to secure your booking.`
            : `${r.name} will confirm your booking, and you can follow it in My bookings or the Hungora app.`}
        </p>
        <dl className="confirm__facts">
          <div><dt>Booking</dt><dd>{booking.bookingId}</dd></div>
          <div><dt>When</dt><dd>{longDate(booking.date)}, {booking.time}</dd></div>
          <div><dt>Guests</dt><dd>{booking.guests}</dd></div>
          <div><dt>Table</dt><dd>{table ? table.name || table.number : 'Any table'}</dd></div>
          {booking.isPaid && <div><dt>Deposit</dt><dd>{rupees(booking.totalAmount)} paid</dd></div>}
        </dl>
        {message && <p className="form-error" role="alert">{message}</p>}
        <div className="actions">
          {due && (
            <button type="button" className="btn btn-primary" disabled={busy} onClick={pay}>
              {busy ? 'Opening payment' : `Pay ${rupees(booking.totalAmount)}`}
            </button>
          )}
          <a className={`btn ${due ? 'btn-ghost' : 'btn-primary'}`} href="/bookings">
            My bookings
          </a>
        </div>
      </div>
    </section>
  )
}
