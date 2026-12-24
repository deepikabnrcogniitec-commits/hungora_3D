import { IconCalendar, IconHome, IconPhone, IconSearch } from './Icons'
import { pageHref } from '../lib/links'

const tabs = [
  { label: 'Home', href: '/', Icon: IconHome },
  { label: 'Find a table', href: '/restaurants', Icon: IconSearch },
  { label: 'My bookings', href: '/bookings', Icon: IconCalendar },
  { label: 'Get the app', href: '#download', Icon: IconPhone },
]

/** Phones only: the main places, in thumb's reach, laid out like the app's own tab bar. */
export default function TabBar({ onHome }: { onHome: boolean }) {
  return (
    <nav className="tabs" aria-label="Quick links">
      {tabs.map(({ label, href, Icon }) => (
        <a key={href} href={pageHref(href, onHome)} aria-current={href === window.location.pathname ? 'page' : undefined}>
          <Icon size={21} />
          {label}
        </a>
      ))}
    </nav>
  )
}
