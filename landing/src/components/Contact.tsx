import { useState } from 'react'
import Room from './Room'
import { IconArrowRight, IconCheck } from './Icons'
import './Contact.css'

const EMAIL = 'admin@hungora.com'
const ADDRESS = 'House #30, 2nd Cross St, Thazhambur, Chennai, Tamil Nadu 600130'
const MAP_QUERY = encodeURIComponent(`${ADDRESS}, India`)

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div id="contact-us">
      <Room shot="contact-top" className="page-top">
        <span className="label">Contact us</span>
        <h1>
          Connect with the <span className="soft">Hungora team.</span>
        </h1>
        <p className="lead">
          Have a question, partnership enquiry, or feedback? We’re here to help &amp; we’d love to hear from you.
        </p>
      </Room>

      <Room shot="contact-ways" side="right" className="contact">
        <span className="label">Email us</span>
        <a className="contact__value" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <p className="lead">For support, partnerships and press — we reply within one business day.</p>
        <div className="actions">
          <a className="btn btn-primary" href={`mailto:${EMAIL}`}>
            Write to us <IconArrowRight size={18} />
          </a>
          <button type="button" className="btn btn-ghost" onClick={copyEmail}>
            {copied ? (
              <>
                <IconCheck size={18} /> Copied
              </>
            ) : (
              'Copy email'
            )}
          </button>
        </div>
      </Room>

      <Room shot="contact-office" side="wide" className="contact">
        <div className="contact__office">
          <div>
            <span className="label">Chennai office</span>
            <address className="contact__value">
              House #30, 2nd Cross St,
              <br />
              Thazhambur, Chennai,
              <br />
              Tamil Nadu 600130
            </address>
            <div className="actions">
              <a className="btn btn-ghost" href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`} target="_blank" rel="noreferrer">
                Get directions <IconArrowRight size={18} />
              </a>
            </div>
            <p className="contact__slogan">
              HUNGORA<sup>™</sup> <span className="soft">Book Smart. Dine Better.</span>
            </p>
          </div>
          <iframe
            title="Hungora Chennai office on the map"
            src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Room>
    </div>
  )
}
