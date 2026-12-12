import { lazy, Suspense, useState } from 'react'
import { Navigation } from './components/Navigation'
import { useEffect } from 'react'
import { PortfolioIntro } from './components/PortfolioIntro'
import { Projects } from './components/Projects'
import { About, Contact, Footer, Hero, Stack } from './components/Sections'

const Terminal = lazy(() => import('./components/Terminal').then(({ Terminal }) => ({ default: Terminal })))

export function App({ showIntro }: { showIntro: boolean }) {
  const [terminal, setTerminal] = useState(false)

  useEffect(() => {
    const hash = location.hash
    if (!hash || hash.startsWith('#proyecto-')) return
    const frame = requestAnimationFrame(() => {
      if (location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Navigation openTerminal={() => setTerminal(true)} />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <Stack />
        <Contact />
      </main>
      <Footer />
      {showIntro && <PortfolioIntro />}
      {terminal && <Suspense fallback={null}><Terminal onClose={() => setTerminal(false)} /></Suspense>}
    </>
  )
}
