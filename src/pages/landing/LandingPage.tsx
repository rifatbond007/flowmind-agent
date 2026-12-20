import { BoxKinds } from './sections/BoxKinds/BoxKinds.tsx'
import { Closing } from './sections/Closing/Closing.tsx'
import { Faq } from './sections/Faq/Faq.tsx'
import { Footer } from './sections/Footer/Footer.tsx'
import { Hero } from './sections/Hero/Hero.tsx'
import { Intro } from './sections/Intro/Intro.tsx'
import { Nav } from './sections/Nav/Nav.tsx'
import { Privacy } from './sections/Privacy/Privacy.tsx'
import { Product } from './sections/Product/Product.tsx'
import { PRODUCTS } from './sections/Product/products.tsx'
import { Quickstart } from './sections/Quickstart/Quickstart.tsx'
import { Roadmap } from './sections/Roadmap/Roadmap.tsx'
import { Stack } from './sections/Stack/Stack.tsx'
import { useReveal } from './ui/motion.ts'

// Only composes the page. Each section owns its markup, content and styles; ui/ holds what they share.
export function LandingPage() {
  useReveal()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Intro />
        {PRODUCTS.map((product) => <Product key={product.id} {...product} />)}
        <Privacy />
        <Stack />
        <BoxKinds />
        <Quickstart />
        <Roadmap />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
