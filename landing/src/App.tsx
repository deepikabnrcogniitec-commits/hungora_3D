import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import RestaurantShowcase from './components/RestaurantShowcase'
import Testimonials from './components/Testimonials'
import Faq from './components/Faq'
import AppDownload from './components/AppDownload'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <RestaurantShowcase />
        <Testimonials />
        <Faq />
        <AppDownload />
      </main>
      <Footer />
    </>
  )
}
