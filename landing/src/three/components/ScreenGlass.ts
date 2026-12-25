import * as THREE from 'three'
import { APP_SCREENS, appScreenSrc, type AppScreen } from '../appScreens'
import { PHONE } from '../models/objects'
import { prefersReducedMotion } from '../core/quality'

const W = PHONE.w - PHONE.bezel * 2
const H = PHONE.h - PHONE.bezel * 2
const CORNERS = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => new THREE.Vector3((x * W) / 2, (y * H) / 2, PHONE.d / 2 + 0.0003))
/** the picture takes over from the 3D screen once the phone is this wide on the page, in CSS pixels */
const NEAR = 120

/**
 * Text inside a 3D scene is resampled, lit and filmed, so small type turns soft. Up close, the phone's screen is
 * therefore an ordinary picture that the browser draws at full resolution, laid exactly over the glass every frame.
 */
export class ScreenGlass {
  private el = document.createElement('div')
  private pics = new Map<AppScreen, HTMLImageElement>()
  private shown: AppScreen | null = null
  private width = 0
  private p = new THREE.Vector3()

  constructor(host: HTMLElement) {
    this.el.className = 'app-glass'
    this.el.setAttribute('aria-hidden', 'true')
    host.append(this.el)
  }

  private load() {
    for (const name of APP_SCREENS) {
      const img = new Image()
      img.alt = ''
      img.src = appScreenSrc(name)
      this.pics.set(name, img)
      this.el.append(img)
    }
  }

  /** `phone` is the object whose origin is the phone's centre. */
  update(phone: THREE.Object3D, camera: THREE.Camera, view: { width: number; height: number }, want: AppScreen) {
    let behind = false
    const [a, b, c, d] = CORNERS.map((v) => {
      this.p.copy(v).applyMatrix4(phone.matrixWorld).project(camera)
      if (this.p.z > 1) behind = true
      return { x: ((this.p.x + 1) / 2) * view.width, y: ((1 - this.p.y) / 2) * view.height }
    })
    const across = Math.hypot(b.x - a.x, b.y - a.y)
    const near = !behind && across > NEAR
    if (near && !this.pics.size) this.load()
    const ready = near && !!this.pics.get(want)?.complete
    if (ready && want !== this.shown) {
      this.pics.forEach((img, name) => img.classList.toggle('is-on', name === want))
      if (this.shown && !prefersReducedMotion()) this.pics.get(want)!.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' })
      this.shown = want
    }
    this.el.classList.toggle('is-near', near && !!this.shown)
    if (!near) return

    // Laid out at the size it is seen, so the browser never has to enlarge or shrink it afterwards.
    if (Math.abs(across - this.width) > this.width * 0.03) {
      this.width = Math.round(across)
      this.el.style.width = `${this.width}px`
      this.el.style.height = `${Math.round((this.width * H) / W)}px`
    }
    const w = this.width
    const h = Math.round((w * H) / W)
    // the perspective map from the flat w x h picture to the four corners on the page
    const [dx1, dx2, dx3] = [b.x - c.x, d.x - c.x, a.x - b.x + c.x - d.x]
    const [dy1, dy2, dy3] = [b.y - c.y, d.y - c.y, a.y - b.y + c.y - d.y]
    const det = dx1 * dy2 - dx2 * dy1
    const g = (dx3 * dy2 - dx2 * dy3) / det
    const k = (dx1 * dy3 - dx3 * dy1) / det
    const m = [
      (b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w,
      (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h,
      0, 0, 1, 0,
      a.x, a.y, 0, 1,
    ]
    this.el.style.transform = `matrix3d(${m.map((n) => n.toFixed(9)).join(',')})`
  }

  dispose() {
    this.el.remove()
  }
}
