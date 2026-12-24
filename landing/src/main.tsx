import App from './App'
import { mount } from './shell/mount'

// Browsers hold on to old favicons, so the logo is set again with a fresh address.
;(function setFavicon() {
  document.querySelectorAll('link[rel*="icon"]').forEach((el) => el.remove())
  const link = document.createElement('link')
  link.rel = 'icon'
  link.type = 'image/png'
  link.href = '/loggggooo.png?' + Date.now()
  document.head.appendChild(link)
})()

mount(<App />)
