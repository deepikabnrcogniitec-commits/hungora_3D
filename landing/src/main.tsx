import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Set favicon dynamically to override browser cache - remove all existing and add new
const faviconSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect fill='%23173B59' rx='15' width='100' height='100'/><text x='50' y='68' font-size='55' text-anchor='middle' fill='%23F5A900' font-family='Arial' font-weight='bold'>H</text><circle cx='72' cy='28' r='8' fill='%23E63946'/></svg>`
document.querySelectorAll("link[rel*='icon']").forEach(el => el.remove())
const link = document.createElement('link')
link.rel = 'icon'
link.type = 'image/svg+xml'
link.href = `data:image/svg+xml,${faviconSvg}`
document.head.appendChild(link)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
