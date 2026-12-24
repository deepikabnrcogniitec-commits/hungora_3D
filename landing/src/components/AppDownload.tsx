import Room from './Room'
import { IconApple, IconPlay, IconQr } from './Icons'

/** Get the app. The phone itself is on the table in the scene behind. */
export default function AppDownload() {
  return (
    <Room id="download" className="download">
      <span className="label">Get the app</span>
      <h2>Your table is one tap away.</h2>
      <p className="lead">
        On iOS and Android. Scan the code or grab it from your store to start reserving, unlocking offers, and settling
        bills in seconds.
      </p>
      <div className="actions">
        <a href="#" className="btn btn-primary">
          <IconApple size={20} /> Download on the App Store
        </a>
        <a href="#" className="btn btn-ghost">
          <IconPlay size={18} /> Get it on Google Play
        </a>
      </div>
      <p className="download__qr">
        <IconQr size={56} /> Scan to download
      </p>
    </Room>
  )
}
