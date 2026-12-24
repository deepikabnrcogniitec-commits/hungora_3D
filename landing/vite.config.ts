import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url))

/** Pages that moved to a new address: old path → [new path, file that serves it]. The old path redirects. */
const moved: Record<string, [string, string]> = {
  partner: ['grow-with-hungora', 'partner.html'],
  features: ['platform-features', 'features.html'],
}

/** Serve the clean page URLs (/how-it-works, /platform-features, /grow-with-hungora, /contact, /business, /restaurants, /restaurant, /book, /bookings) from their .html files in dev and preview (nginx does the same), and redirect the moved ones. */
const cleanUrls = (): Plugin => {
  const rewrite = (
    req: { url?: string },
    res: { statusCode: number; setHeader: (k: string, v: string) => void; end: () => void },
    next: () => void,
  ) => {
    for (const [from, [to, file]] of Object.entries(moved)) {
      const re = (p: string) => new RegExp(`^/${p}(?=[?#]|$)`)
      if (req.url && re(from).test(req.url)) {
        res.statusCode = 301
        res.setHeader('Location', req.url.replace(re(from), `/${to}`))
        return res.end()
      }
      if (req.url && re(to).test(req.url)) {
        req.url = req.url.replace(re(to), `/${file}`)
        return next()
      }
    }
    const m = req.url?.match(/^\/(how-it-works|contact|business|restaurants|restaurant|bookings|book)(?=[?#]|$)/)
    if (m) req.url = req.url!.replace(m[0], `${m[0]}.html`)
    next()
  }
  return {
    name: 'clean-urls',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  }
}

export default defineConfig({
  plugins: [react(), cleanUrls()],
  server: {
    port: 5190,
    // the hero banner URL comes from the backend's public settings (nginx does this in prod)
    proxy: {
      '/api': { target: process.env.API_URL ?? 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: process.env.API_URL ?? 'http://localhost:5000', changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        howItWorks: page('./how-it-works.html'),
        features: page('./features.html'),
        partner: page('./partner.html'),
        contact: page('./contact.html'),
        business: page('./business.html'),
        restaurants: page('./restaurants.html'),
        restaurant: page('./restaurant.html'),
        book: page('./book.html'),
        bookings: page('./bookings.html'),
      },
    },
  },
})
