import { lazy, Suspense, useState } from 'react'
import { usePortfolioMotion } from './effects/portfolioMotion'
import { Navigation } from './components/Navigation'
import { useEffect } from 'react'
import { Projects } from './components/Projects'
import { About, Contact, Footer, Hero, Stack } from './components/Sections'

const Terminal = lazy(() => import('./components/Terminal').then(({ Terminal }) => ({ default: Terminal })))

export function App() {
  const sequence = usePortfolioMotion()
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
        <div className="sequence" ref={sequence}>
          <section id="inicio" aria-labelledby="hero-title">
            <div className="pin"><Hero /></div>
          </section>
          <section id="perfil" aria-labelledby="about-title">
            <div className="pin"><About /></div>
          </section>
          <Projects />
        </div>
        <div className="stack-seam" aria-hidden="true"><canvas /></div>
        <Stack />
        <Contact />
      </main>
      <Footer />
      {terminal && <Suspense fallback={null}><Terminal onClose={() => setTerminal(false)} /></Suspense>}
    </>
  )
}
