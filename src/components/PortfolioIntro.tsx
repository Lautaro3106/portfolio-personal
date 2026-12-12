import { useEffect, useState } from 'react'
import './portfolio-intro.css'

const sessionKey = 'portfolio:intro-seen'
const fallbackDelay = 3900

export function claimPortfolioIntro() {
  try {
    if (sessionStorage.getItem(sessionKey) !== null) return false
    sessionStorage.setItem(sessionKey, '1')
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export function PortfolioIntro() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!visible) return
    const timeout = window.setTimeout(() => setVisible(false), fallbackDelay)
    return () => window.clearTimeout(timeout)
  }, [visible])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      className="portfolio-intro"
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setVisible(false)
      }}
    >
      <div className="portfolio-intro__curtain" />
      <div className="portfolio-intro__mark" />
    </div>
  )
}
