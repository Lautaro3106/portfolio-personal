/* global window, document, sessionStorage, MutationObserver */
(() => {
  const root = document.documentElement
  const active = 'portfolio-intro-active'
  const key = 'portfolio:intro-seen'

  window.addEventListener('error', event => {
    const moduleLoadFailed = event.target?.tagName === 'SCRIPT' && event.target.type === 'module'
    const sameOriginScriptFailed = event.filename?.startsWith(window.location.origin + '/')
    if (!moduleLoadFailed && !sameOriginScriptFailed) return
    const fallback = document.getElementById('portfolio-fallback')
    if (fallback && !document.getElementById('root')?.hasChildNodes()) {
      root.classList.remove(active)
      fallback.hidden = false
    }
  }, true)

  try {
    if (window.location.pathname !== '/' || window.location.hash || sessionStorage.getItem(key) !== null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem(key, '1')
      return
    }
  } catch {
    return
  }

  function finish() {
    observer.disconnect()
    root.classList.remove(active)
    window.clearTimeout(fallback)
    document.removeEventListener('animationend', onAnimationEnd)
    document.removeEventListener('animationstart', onAnimationStart)
    window.removeEventListener('pagehide', finish)
  }

  function onAnimationEnd(event) {
    if (event.animationName === 'intro-finish' && event.target.classList.contains('portfolio-intro')) finish()
  }

  function onAnimationStart(event) {
    if (event.animationName !== 'intro-finish') return
    window.clearTimeout(fallback)
    fallback = window.setTimeout(finish, 3900)
  }

  let fallback
  const observer = new MutationObserver(activate)

  function activate() {
    if (!document.querySelector('.portfolio-intro')) return
    observer.disconnect()

    try {
      sessionStorage.setItem(key, '1')
    } catch {
      finish()
      return
    }

    // The head script can run while the body is still downloading.
    fallback = window.setTimeout(finish, 3900)
    document.addEventListener('animationstart', onAnimationStart)
    document.addEventListener('animationend', onAnimationEnd)
    root.classList.add(active)
  }

  window.addEventListener('pagehide', finish, { once: true })
  observer.observe(root, { childList: true, subtree: true })
  activate()
})()
