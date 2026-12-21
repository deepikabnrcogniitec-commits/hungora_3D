import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Set favicon dynamically - runs on every page load
;(function setFavicon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="#173B59" rx="15" width="100" height="100"/><text x="50" y="68" font-size="55" text-anchor="middle" fill="#F5A900" font-family="Arial" font-weight="bold">H</text><circle cx="72" cy="28" r="8" fill="#E63946"/></svg>`
  // Remove ALL existing favicons
  document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').forEach(el => el.remove())
  // Create new favicon
  const link = document.createElement('link')
  link.rel = 'shortcut icon'
  link.type = 'image/svg+xml'
  link.href = 'data:image/svg+xml;base64,' + btoa(svg)
  document.getElementsByTagName('head')[0].appendChild(link)
})()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
