/* global window, document, sessionStorage, MutationObserver */
(() => {
  const root = document.documentElement
  const active = 'portfolio-intro-active'
  const key = 'portfolio:intro-seen'

  const checks = []
  let outcome = 'Inicialización en curso'
  let status = 'No evaluado'

  function update() {
    const panel = document.getElementById('intro-diagnostic-report')
    if (!panel) return
    panel.textContent = [
      'Resultado: ' + outcome,
      'Cortina: ' + status,
      ...checks,
    ].join('\n')
  }

  function record(message) {
    checks.push(Math.round(window.performance.now()) + ' ms · ' + message)
    update()
  }

  function decide(message) {
    outcome = message
    record(message)
  }

  record('Script de cabecera ejecutado')
  record('Navegación: ' + (window.performance.getEntriesByType('navigation')[0]?.type ?? 'desconocida'))
  record('Chrome iOS (CriOS): ' + /CriOS\//.test(window.navigator.userAgent))
  record('Máscara exclude / WebKit xor: ' + window.CSS.supports('mask-composite', 'exclude') +
    ' / ' + window.CSS.supports('-webkit-mask-composite', 'xor'))
  document.addEventListener('DOMContentLoaded', () => {
    const curtain = document.querySelector('.portfolio-intro')
    const treatment = curtain ? window.getComputedStyle(curtain) : null
    record('Consulta CSS de movimiento reducido: ' + window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const sheet = document.querySelector('link[href="/intro/portfolio-intro.css"]')
    record('HTML de la cortina: ' + Boolean(curtain) + ' · CSS disponible: ' + Boolean(sheet?.sheet))
    record('Estado calculado: ' + (treatment ? treatment.display + ' / ' + treatment.animationName : 'sin cortina'))
    update()
  }, { once: true })
  window.addEventListener('load', () => {
    const svg = window.performance.getEntriesByType('resource').filter(entry =>
      entry.name.startsWith(window.location.origin + '/brand/lp.svg'))
    record('Peticiones registradas al SVG LP: ' + svg.length +
      (svg.some(entry => entry.responseStatus >= 400) ? ' · error HTTP' : ''))
  }, { once: true })
  document.addEventListener('securitypolicyviolation', event =>
    record('CSP bloqueó: ' + event.violatedDirective))
  window.addEventListener('pageshow', event => record('pageshow · restaurada: ' + event.persisted))
  document.addEventListener('visibilitychange', () => record('Visibilidad: ' + document.visibilityState))

  window.addEventListener('error', event => {
    const moduleLoadFailed = event.target?.tagName === 'SCRIPT' && event.target.type === 'module'
    const sameOriginScriptFailed = event.filename?.startsWith(window.location.origin + '/')
    if (!moduleLoadFailed && !sameOriginScriptFailed) return
    const fallback = document.getElementById('portfolio-fallback')
    if (fallback && !document.getElementById('root')?.hasChildNodes()) {
      decide('Recuperación: falló el módulo principal')
      root.classList.remove(active)
      fallback.hidden = false
    }
  }, true)

  const home = window.location.pathname === '/'
  const hasHash = Boolean(window.location.hash)
  record('Portada: ' + home + ' · ancla presente: ' + hasHash)
  if (!home || hasHash) {
    decide('Omitida: ' + (!home ? 'fuera de la portada' : 'entrada por ancla'))
    return
  }

  let phase = 'lectura de sessionStorage'
  try {
    const seen = sessionStorage.getItem(key) !== null
    record('Marca de esta sesión: ' + (seen ? 'presente' : 'ausente'))
    if (seen) {
      decide('Omitida: la sesión de esta pestaña ya está marcada')
      return
    }
    phase = 'consulta de movimiento reducido'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    record('Movimiento reducido: ' + reduced)
    if (reduced) {
      phase = 'escritura de sessionStorage para movimiento reducido'
      sessionStorage.setItem(key, '1')
      decide('Omitida: preferencia de movimiento reducido')
      return
    }
  } catch (error) {
    decide('Omitida: falló ' + phase + ' (' + error.name + ')')
    return
  }

  function onPageHide(event) {
    decide('Interrumpida: pagehide · restaurable: ' + event.persisted)
    finish()
  }

  function onTimeout() {
    decide('Interrumpida: venció el temporizador de seguridad')
    finish()
  }

  function finish() {
    observer.disconnect()
    root.classList.remove(active)
    window.clearTimeout(fallback)
    document.removeEventListener('animationend', onAnimationEnd)
    document.removeEventListener('animationstart', onAnimationStart)
    window.removeEventListener('pagehide', onPageHide)
  }

  function onAnimationEnd(event) {
    if (event.animationName !== 'intro-finish' || !event.target.classList.contains('portfolio-intro')) return
    decide('Completada: ' + event.elapsedTime + ' s')
    finish()
  }

  function onAnimationStart(event) {
    if (event.animationName !== 'intro-finish') return
    decide('En reproducción: se recibió animationstart')
    window.clearTimeout(fallback)
    fallback = window.setTimeout(onTimeout, 3900)
  }

  let fallback
  const observer = new MutationObserver(activate)

  function activate() {
    if (!document.querySelector('.portfolio-intro')) return
    observer.disconnect()

    try {
      sessionStorage.setItem(key, '1')
    } catch (error) {
      decide('Omitida: falló la escritura de sessionStorage (' + error.name + ')')
      finish()
      return
    }

    // The head script can run while the body is still downloading.
    fallback = window.setTimeout(onTimeout, 3900)
    document.addEventListener('animationstart', onAnimationStart)
    document.addEventListener('animationend', onAnimationEnd)
    root.classList.add(active)
    status = 'Activada y sesión marcada'
    decide('Activada: esperando animationstart')
  }

  window.addEventListener('pagehide', onPageHide, { once: true })
  observer.observe(root, { childList: true, subtree: true })
  activate()
})()
