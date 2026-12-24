import { IconArrowRight, IconFacebook, IconInstagram, IconX, IconYoutube } from './Icons'
import { pageHref } from '../lib/links'
import Mark from '../shell/Mark'

type FooterLink = { label: string; href?: string; external?: boolean }

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore HUNGORA',
    links: [
      { label: 'Find a table', href: '/restaurants' },
      { label: 'My bookings', href: '/bookings' },
      { label: 'About us', href: '#about' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Grow With HUNGORA', href: '/grow-with-hungora' },
      { label: 'Platform Features', href: '/platform-features' },
      { label: 'FAQs', href: '#faq' },
      { label: 'Connect', href: '/contact' },
    ],
  },
  {
    title: 'For Restaurants',
    links: [
      { label: 'Grow With HUNGORA', href: '/grow-with-hungora' },
      { label: 'Restaurant Partnership Model', href: '/business' },
      // the owner panel is served by nginx at /owner/
      { label: 'Owner dashboard', href: '/owner/', external: true },
      { label: 'Help Centre', href: '/contact' },
    ],
  },
  {
    title: 'Legal and Policies',
    links: [
      { label: 'Terms of Service', href: '/legal/terms-and-conditions.pdf', external: true },
      { label: 'Privacy Policy', href: '/legal/privacy-policy.pdf', external: true },
      { label: 'Cookie Policy', href: '/legal/cookie-policy.pdf', external: true },
      // no Content Guidelines document is published yet: shown as text until one exists
      { label: 'Content Guidelines' },
    ],
  },
]

const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/hungoraofficial/', Icon: IconInstagram },
  { label: 'Facebook', href: 'https://www.facebook.com/HungoraOfficial', Icon: IconFacebook },
  { label: 'YouTube', href: 'https://www.youtube.com/@HungoraOfficial', Icon: IconYoutube },
  { label: 'X (Twitter)', href: 'https://x.com/OfficialHungora', Icon: IconX },
]

// Legal docs are static PDFs in public/legal — open in a new tab (browser's PDF viewer).
const pdfLink = { target: '_blank', rel: 'noopener noreferrer' }

export default function Footer({ onHome = true }: { onHome?: boolean }) {
  return (
    <footer id="contact" className="footer">
      <div className="footer__call">
        <h2>
          Ready to skip the wait? <span className="soft">Download Hungora.</span>
        </h2>
        <a href="#download" className="btn btn-primary">
          Get the app <IconArrowRight size={18} />
        </a>
      </div>

      {!onHome && (
        <div className="footer__call">
          <div>
            <span className="label">For Restaurants</span>
            <h2>Grow Your Restaurant With HUNGORA</h2>
            <p>
              Reach more diners, increase your visibility and grow your restaurant business with HUNGORA&rsquo;s smarter
              dining platform.
            </p>
          </div>
          <a href="/grow-with-hungora" className="btn btn-ghost">
            Partner With Us <IconArrowRight size={18} />
          </a>
        </div>
      )}

      <div className="footer__main">
        <div>
          <a href={pageHref('#top', onHome)} aria-label="Hungora home">
            <Mark />
          </a>
          <p>The smartest way to dine</p>
        </div>

        {columns.map((c) => (
          <div key={c.title}>
            <h3>{c.title}</h3>
            <ul>
              {c.links.map((l) => (
                <li key={l.label}>
                  {!l.href ? (
                    l.label
                  ) : l.external ? (
                    <a href={l.href} {...pdfLink}>
                      {l.label}
                    </a>
                  ) : (
                    <a href={pageHref(l.href, onHome)}>{l.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3>Connect With Us</h3>
          <ul>
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Hungora on ${label}`}>
                  <Icon size={17} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer__legal">
        <p>
          By accessing or continuing to use this platform, you agree to abide by our{' '}
          <a href="/legal/terms-and-conditions.pdf" {...pdfLink}>Terms of Service</a>,{' '}
          <a href="/legal/cookie-policy.pdf" {...pdfLink}>Cookie Policy</a>,{' '}
          <a href="/legal/privacy-policy.pdf" {...pdfLink}>Privacy Policy</a>, and Content Guidelines. All third-party
          trademarks, logos, and brand assets displayed are the property of their respective owners.
        </p>
        <p>© 2026 HUNGORA™ (Hungora Technologies Private Ltd.). All rights reserved.</p>
      </div>
    </footer>
  )
}
