import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Set favicon dynamically using PNG logo
;(function setFavicon() {
  document.querySelectorAll('link[rel*="icon"]').forEach(el => el.remove())
  const link = document.createElement('link')
  link.rel = 'icon'
  link.type = 'image/png'
  link.href = '/loggggooo.png?' + Date.now()
  document.head.appendChild(link)
})()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
