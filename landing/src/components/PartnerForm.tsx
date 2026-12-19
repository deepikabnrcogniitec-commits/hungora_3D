import { useEffect, useRef, useState, type FormEvent } from 'react'
import { IconArrowRight, IconCheck } from './Icons'
import './PartnerForm.css'

const ENDPOINT = '/api/partner-applications'

type Fields = {
  restaurantName: string
  ownerName: string
  phone: string
  email: string
  address: string
  restaurantType: '' | 'veg' | 'non-veg' | 'both'
  outlets: string
  additionalInfo: string
}

type Errors = Partial<Record<keyof Fields, string>>

const empty: Fields = {
  restaurantName: '',
  ownerName: '',
  phone: '',
  email: '',
  address: '',
  restaurantType: '',
  outlets: '',
  additionalInfo: '',
}

const PHONE_RE = /^(\+?91|0)?[6-9]\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Same rules the API enforces, so most mistakes are caught before sending. */
function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.restaurantName.trim()) e.restaurantName = 'Restaurant name is required'
  if (!f.ownerName.trim()) e.ownerName = 'Owner / contact person is required'
  if (!f.phone.trim()) e.phone = 'Mobile number is required'
  else if (!PHONE_RE.test(f.phone.replace(/[\s-]+/g, ''))) e.phone = 'Enter a valid 10-digit mobile number'
  if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address'
  if (!f.address.trim()) e.address = 'Restaurant address is required'
  if (f.outlets) {
    const n = Number(f.outlets)
    if (!Number.isInteger(n) || n < 1 || n > 1000) e.outlets = 'Enter a number between 1 and 1000'
  }
  return e
}

type Status = 'idle' | 'sending' | 'done' | 'error'

/** The restaurant partnership application that opens when a visitor clicks "Become a partner". */
export default function PartnerForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [fields, setFields] = useState<Fields>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest)
  }

  const close = () => {
    onClose()
    if (status === 'done') {
      setFields(empty)
      setStatus('idle')
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validate(fields)
    setErrors(found)
    setApiError('')
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0]
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        // Field errors from the API's validator: show them next to the fields.
        if (Array.isArray(data?.errors) && data.errors.length) {
          const fromApi: Errors = {}
          for (const err of data.errors) {
            const key = (err.path ?? err.param ?? err.field) as keyof Fields
            if (key in empty && !fromApi[key]) fromApi[key] = err.msg ?? err.message
          }
          if (Object.keys(fromApi).length) {
            setErrors(fromApi)
            setStatus('idle')
            return
          }
        }
        throw new Error(
          res.status === 429
            ? 'Too many applications from this connection. Please try again later.'
            : data?.message || 'We could not submit your application. Please try again.',
        )
      }
      setStatus('done')
    } catch (err) {
      setApiError(
        err instanceof TypeError
          ? 'Could not reach the server. Check your internet connection and try again.'
          : err instanceof Error
            ? err.message
            : 'We could not submit your application. Please try again.',
      )
      setStatus('error')
    }
  }

  const field = (key: keyof Fields) => ({
    name: key,
    id: `pform-${key}`,
    value: fields[key],
    onChange: set(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `pform-${key}-err` : undefined,
  })

  const err = (key: keyof Fields) =>
    errors[key] && (
      <small className="pform__msg" id={`pform-${key}-err`}>
        {errors[key]}
      </small>
    )

  return (
    <dialog
      ref={dialogRef}
      className="pform"
      aria-labelledby="pform-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="pform__panel">
        <button type="button" className="pform__close" aria-label="Close" onClick={close}>
          ×
        </button>

        {status === 'done' ? (
          <div className="pform__done" role="status">
            <span className="pform__done-icon">
              <IconCheck size={28} />
            </span>
            <h3 id="pform-title">Application submitted</h3>
            <p>
              Thank you, {fields.ownerName.trim().split(' ')[0] || 'there'}. We've received the application for{' '}
              {fields.restaurantName.trim() || 'your restaurant'}. Our partnerships team will contact you shortly.
            </p>
            <button type="button" className="btn btn-primary" onClick={close}>
              Done
            </button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate>
            <span className="eyebrow">Become a partner</span>
            <h3 id="pform-title">Restaurant partnership application</h3>
            <p className="pform__lead">Tell us about your restaurant and we'll get in touch. Fields marked * are required.</p>

            <div className="pform__grid">
              <div className="pform__field pform__field--full">
                <label htmlFor="pform-restaurantName">Restaurant name *</label>
                <input {...field('restaurantName')} maxLength={120} autoComplete="organization" />
                {err('restaurantName')}
              </div>
              <div className="pform__field">
                <label htmlFor="pform-ownerName">Owner / contact person *</label>
                <input {...field('ownerName')} maxLength={80} autoComplete="name" />
                {err('ownerName')}
              </div>
              <div className="pform__field">
                <label htmlFor="pform-phone">Mobile number *</label>
                <input {...field('phone')} type="tel" inputMode="tel" maxLength={16} autoComplete="tel" placeholder="98765 43210" />
                {err('phone')}
              </div>
              <div className="pform__field pform__field--full">
                <label htmlFor="pform-email">Email address</label>
                <input {...field('email')} type="email" maxLength={120} autoComplete="email" />
                {err('email')}
              </div>
              <div className="pform__field pform__field--full">
                <label htmlFor="pform-address">Restaurant address *</label>
                <textarea {...field('address')} rows={2} maxLength={300} autoComplete="street-address" />
                {err('address')}
              </div>
              <div className="pform__field">
                <label htmlFor="pform-restaurantType">Restaurant type</label>
                <select {...field('restaurantType')}>
                  <option value="">Select</option>
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="both">Both</option>
                </select>
                {err('restaurantType')}
              </div>
              <div className="pform__field">
                <label htmlFor="pform-outlets">Number of outlets</label>
                <input {...field('outlets')} type="number" inputMode="numeric" min={1} max={1000} step={1} />
                {err('outlets')}
              </div>
              <div className="pform__field pform__field--full">
                <label htmlFor="pform-additionalInfo">Additional information</label>
                <textarea {...field('additionalInfo')} rows={3} maxLength={1000} />
                {err('additionalInfo')}
              </div>
            </div>

            {status === 'error' && (
              <p className="pform__error" role="alert">
                {apiError}
              </p>
            )}

            <button type="submit" className="btn btn-primary pform__submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Submitting…' : 'Submit application'} <IconArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
