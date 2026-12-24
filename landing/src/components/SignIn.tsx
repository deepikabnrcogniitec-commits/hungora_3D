import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/http'
import { forgotPassword, login, register, sendOtp, verifyOtp } from '../api/session'

type Mode = 'phone' | 'code' | 'email' | 'register' | 'forgot'

const heading: Record<Mode, string> = {
  phone: 'Sign in with your phone',
  code: 'Enter the code',
  email: 'Sign in with email',
  register: 'Create your account',
  forgot: 'Reset your password',
}

/** Sign in with the same account as the Hungora app. The page around it reacts to the session changing. */
export default function SignIn({ title: Title = 'h3' }: { title?: 'h2' | 'h3' }) {
  const [mode, setMode] = useState<Mode>('phone')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [fields, setFields] = useState<Record<string, string>>({})

  const go = (m: Mode) => {
    setMode(m)
    setError('')
    setNote('')
    setFields({})
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    setBusy(true)
    setError('')
    setFields({})
    try {
      if (mode === 'phone') {
        await sendOtp(phone)
        go('code')
        setNote(`We sent a 6-digit code to ${phone}.`)
      } else if (mode === 'code') await verifyOtp(phone, get('otp'))
      else if (mode === 'email') await login(get('email'), String(data.get('password')))
      else if (mode === 'register') await register({ name: get('name'), email: get('email'), phone: get('phone'), password: String(data.get('password')) })
      else {
        await forgotPassword(get('email'))
        setNote('If that email has an account, a reset link is on its way.')
      }
    } catch (err) {
      const e = err as ApiError
      setFields(e.fields ?? {})
      setError(Object.keys(e.fields ?? {}).length ? '' : e.message)
    } finally {
      setBusy(false)
    }
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} aria-invalid={fields[name] ? true : undefined} {...props} />
      {fields[name] && <small>{fields[name]}</small>}
    </label>
  )
  const email = () => field('email', 'Email', { type: 'email', required: true, autoComplete: 'email' })

  return (
    <div className="signin">
      <Title>{heading[mode]}</Title>
      <form onSubmit={submit} key={mode}>
        {mode === 'phone' && field('phone', 'Phone number', { type: 'tel', required: true, autoComplete: 'tel', placeholder: '+91 98765 43210', value: phone, onChange: (e) => setPhone(e.target.value) })}
        {mode === 'code' && field('otp', '6-digit code', { inputMode: 'numeric', required: true, autoComplete: 'one-time-code', pattern: '[0-9]{6}', maxLength: 6, autoFocus: true })}
        {mode === 'register' && field('name', 'Your name', { required: true, autoComplete: 'name', maxLength: 50 })}
        {(mode === 'email' || mode === 'register' || mode === 'forgot') && email()}
        {mode === 'register' && field('phone', 'Phone number (optional)', { type: 'tel', autoComplete: 'tel' })}
        {mode === 'email' && field('password', 'Password', { type: 'password', required: true, autoComplete: 'current-password' })}
        {mode === 'register' && field('password', 'Password, 8 or more characters with a capital letter and a number', { type: 'password', required: true, minLength: 8, autoComplete: 'new-password' })}
        {mode === 'phone' && <p>We will text you a 6-digit code. No password needed.</p>}
        {note && <p role="status">{note}</p>}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'One moment' : { phone: 'Send code', code: 'Sign in', email: 'Sign in', register: 'Create account', forgot: 'Send reset link' }[mode]}
        </button>
      </form>
      <p className="signin__other">
        {mode === 'code' && <button type="button" onClick={() => go('phone')}>Use a different number</button>}
        {mode !== 'phone' && mode !== 'code' && <button type="button" onClick={() => go('phone')}>Use your phone</button>}
        {mode !== 'email' && mode !== 'code' && <button type="button" onClick={() => go('email')}>Use email</button>}
        {mode === 'email' && <button type="button" onClick={() => go('forgot')}>Forgot password</button>}
        {mode !== 'register' && mode !== 'code' && <button type="button" onClick={() => go('register')}>Create an account</button>}
      </p>
    </div>
  )
}
