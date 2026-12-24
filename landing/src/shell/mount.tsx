import React, { type ReactNode } from 'react'
import ReactDOM from 'react-dom/client'
import '../index.css'
import './shell.css'

/** Starts a page. */
export function mount(page: ReactNode) {
  ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode>{page}</React.StrictMode>)
}
