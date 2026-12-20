import { IconArrowRight, IconFacebook, IconInstagram, IconX, IconYoutube } from './Icons'
import { pageHref } from '../lib/links'
import './Footer.css'

const logo = '/loggggooo.png'

type FooterLink = { label: string; href?: string; external?: boolean }

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore HUNGORA',
    links: [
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
      { label: 'Owner dashboard', href: 'http://localhost:3001', external: true },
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
      {/* Download CTA */}
      <div className="footer__download section">
        <h2>
          Ready to skip the wait? <span className="accent-gold">Download Hungora.</span>
        </h2>
        <a href="#download" className="btn btn-primary">
          Get the app <IconArrowRight size={16} />
        </a>
      </div>

      {/* For Restaurants CTA - only on business pages */}
      {!onHome && (
        <div className="footer__cta section">
          <span className="footer__cta-eyebrow mono">For Restaurants</span>
          <h2>
            Grow Your Restaurant <span className="accent">With HUNGORA</span>
          </h2>
          <p className="footer__cta-lead">
            Reach more diners, increase your visibility and grow your restaurant business with HUNGORA&rsquo;s smarter
            dining platform.
          </p>
          <a href="/grow-with-hungora" className="btn btn-primary">
            Partner With Us <IconArrowRight size={16} />
          </a>
        </div>
      )}

      <div className="footer__main">
        <div className="footer__inner">
          <div className="footer__brand">
            <a href={pageHref('#top', onHome)} className="footer__logo">
              <img src={logo} alt="Hungora" />
            </a>
            <p className="footer__tagline">The smartest way to dine</p>
          </div>

          <div className="footer__columns">
            {columns.map((c) => (
              <div key={c.title}>
                <h4 className="mono">{c.title}</h4>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {!l.href ? (
                        <span className="footer__text-link">{l.label}</span>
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
              <h4 className="mono">Connect With Us</h4>
              <ul className="footer__socials">
                {socials.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Hungora on ${label}`}>
                      <span className="footer__social-icon">
                        <Icon size={16} />
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="footer__inner">
          <p className="footer__legal">
            By accessing or continuing to use this platform, you agree to abide by our{' '}
            <a href="/legal/terms-and-conditions.pdf" {...pdfLink}>Terms of Service</a>,{' '}
            <a href="/legal/cookie-policy.pdf" {...pdfLink}>Cookie Policy</a>,{' '}
            <a href="/legal/privacy-policy.pdf" {...pdfLink}>Privacy Policy</a>, and Content Guidelines. All third-party trademarks, logos, and brand assets
            displayed are the property of their respective owners.
          </p>
          <span className="mono"><span style={{fontSize: '1.4em', verticalAlign: 'middle'}}>©</span> 2026 HUNGORA™ (Hungora Technologies Private Ltd.). All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
