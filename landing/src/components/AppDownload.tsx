import { useEffect, useRef, useState } from 'react'
import Room from './Room'
import { IconApple, IconPlay, IconQr } from './Icons'
import { getQuality, prefersReducedMotion } from '../three/core/quality'
import { APP_SCREENS, appScreenSrc, appStore, type AppScreen } from '../three/appScreens'

const about: Record<AppScreen, [string, string]> = {
  home: ['Discover', 'Search by restaurant, cuisine or dish, and see what is near you.'],
  reserve: ['Reserve', 'Pick the day, the time and how many of you are coming.'],
  confirmed: ['Confirmed', 'Your booking ID is ready to show at the restaurant desk.'],
  bill: ['Pay the bill', 'See your offer applied before you pay, right from the table.'],
}

/** Get the app. The phone is on the table in the scene behind, and these buttons change what it shows. */
export default function AppDownload() {
  const screen = appStore.use((s) => s.screen)
  const [picked, setPicked] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const flat = getQuality().tier === 'none'

  // Until the visitor chooses, the phone plays through its screens while it is in view.
  useEffect(() => {
    if (picked || flat || prefersReducedMotion()) return
    let id = 0
    const watch = new IntersectionObserver(([e]) => {
      window.clearInterval(id)
      if (!e.isIntersecting) return
      id = window.setInterval(() => {
        const i = APP_SCREENS.indexOf(appStore.get().screen)
        appStore.set({ screen: APP_SCREENS[(i + 1) % APP_SCREENS.length] })
      }, 6000)
    })
    if (box.current) watch.observe(box.current)
    return () => {
      watch.disconnect()
      window.clearInterval(id)
    }
  }, [picked, flat])

  return (
    <Room id="download" className="download">
      {flat && <img className="screens__flat" src={appScreenSrc(screen)} alt="" loading="lazy" width={975} height={2110} />}
      <span className="label">Get the app</span>
      <h2>Your table is one tap away.</h2>
      <p className="lead">
        On iOS and Android. Scan the code or grab it from your store to start reserving, unlocking offers, and settling
        bills in seconds.
      </p>
      <div ref={box} className="screens-box">
        <div className="screens" role="group" aria-label="See the app">
          {APP_SCREENS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === screen}
              onClick={() => {
                setPicked(true)
                appStore.set({ screen: s })
              }}
            >
              {about[s][0]}
            </button>
          ))}
        </div>
        <p className="screens__say">{about[screen][1]}</p>
      </div>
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
