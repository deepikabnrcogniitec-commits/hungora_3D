import { ApiError, request, type Envelope } from './http'
import { createStore } from '../three/core/store'

/** The signed-in customer. Uses the same accounts and tokens as the Hungora app. */
export type User = { _id: string; name: string; email?: string; phone?: string; role: string }
type Session = { user: User | null; accessToken: string; refreshToken: string }

const KEY = 'hungora-web-auth'
const none: Session = { user: null, accessToken: '', refreshToken: '' }

const load = (): Session => {
  try {
    return { ...none, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return none
  }
}
export const sessionStore = createStore<Session>(load())
const save = (s: Session) => {
  sessionStore.set(s)
  try {
    if (s.user) localStorage.setItem(KEY, JSON.stringify(s))
    else localStorage.removeItem(KEY)
  } catch {
    /* private browsing: stay signed in for this page only */
  }
}
// another tab signed in or out
window.addEventListener('storage', (e) => e.key === KEY && sessionStore.set(load()))

const device = () => {
  try {
    let id = localStorage.getItem('hungora-device')
    if (!id) localStorage.setItem('hungora-device', (id = `web-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`))
    return id
  } catch {
    return 'web'
  }
}

const post = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body, headers: { 'x-device-id': device() } })

const enter = ({ data }: Envelope<Session>) => {
  if (data.user?.role !== 'customer') throw new ApiError('This is a restaurant account. Please sign in with a diner account to book a table.', 403)
  save({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken })
}

export const sendOtp = (phone: string) => post<{ isNewUser: boolean }>('/auth/send-otp', { phone })
export const verifyOtp = (phone: string, otp: string) => post<Session>('/auth/verify-otp', { phone, otp }).then(enter)
export const login = (email: string, password: string) => post<Session>('/auth/login', { email, password }).then(enter)
export const register = async (d: { name: string; email: string; phone: string; password: string }) => {
  await post('/auth/register', { ...d, phone: d.phone || undefined, role: 'customer' })
  await login(d.email, d.password)
}
export const forgotPassword = (email: string) => post('/auth/forgot-password', { email })

export async function logout() {
  const { refreshToken } = sessionStore.get()
  await authed('/auth/logout', { method: 'POST', body: { refreshToken } }).catch(() => {})
  save(none)
}

let refreshing: Promise<void> | null = null
const refresh = () =>
  (refreshing ??= post<{ accessToken: string; refreshToken?: string }>('/auth/refresh-token', { refreshToken: sessionStore.get().refreshToken })
    .then(({ data }) => save({ ...sessionStore.get(), accessToken: data.accessToken, refreshToken: data.refreshToken ?? sessionStore.get().refreshToken }))
    .finally(() => (refreshing = null)))

/** A request as the signed-in customer. An expired sign-in is renewed once; if that fails they are signed out. */
export async function authed<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<Envelope<T>> {
  const go = () => request<T>(path, { ...options, headers: { Authorization: `Bearer ${sessionStore.get().accessToken}`, 'x-device-id': device() } })
  try {
    return await go()
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e
  }
  try {
    await refresh()
  } catch (e) {
    // Losing the connection is not a reason to sign someone out. An expired token is; the backend reports it as a 500.
    if (e instanceof ApiError && !/refresh token/i.test(e.message) && (e.status === 0 || e.status === 429 || e.status >= 500)) throw e
    save(none)
    throw new ApiError('You have been signed out. Please sign in again.', 401)
  }
  return go()
}
