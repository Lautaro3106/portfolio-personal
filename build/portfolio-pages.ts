import type { Plugin } from 'vite'
import { brand } from '../src/config/brand.ts'
import { profile } from '../src/config/portfolio.ts'
import { projectHref, projects } from '../src/config/projects.ts'
import { captureSources, captureStageSources } from '../src/config/capture-images.ts'

const marker = '<!-- portfolio:metadata -->'
const pages = projects.map(project => ({
  path: projectHref(project),
  title: `${project.name} | ${profile.name}`,
  description: project.summary,
  image: project.gallery[0],
}))
const home = {
  title: `${profile.name} | ${profile.title.replace(' | ', ' ')}`,
  description: profile.description,
}
const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escape = (value: string) => value.replace(/[&<>"]/g, character => entities[character])

export function portfolioPages(siteUrl?: string): Plugin {
  const site = siteUrl ? new URL(siteUrl) : undefined
  if (site && (
    site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash || site.port ||
    site.username || site.password || !site.hostname.includes('.') ||
    /(?:^|\.)(localhost|test|invalid|local)$/.test(site.hostname) || /^\d+(?:\.\d+){3}$/.test(site.hostname)
  )) {
    throw new Error('PORTFOLIO_SITE_URL debe ser el origen HTTPS público, sin ruta ni parámetros.')
  }

  function htmlFor(template: string, pathname: string): string {
    if (!template.includes(marker)) throw new Error('Falta el marcador de metadatos del portfolio.')
    const page = pages.find(item => item.path === pathname)
    const { title, description } = page ?? home
    const canonical = site ? new URL(pathname, site).href : undefined
    const socialImage = page
      ? { ...captureSources(page.image.src), src: page.image.src, alt: page.image.alt, type: 'image/webp' }
      : { src: '/social/portfolio.jpg', alt: profile.name + ' · ' + profile.title, width: 1200, height: 630, type: 'image/jpeg' }
    const image = site ? new URL(socialImage.src, site).href : undefined
    const meta = (kind: string, name: string, value: string) => `<meta ${kind}="${name}" content="${escape(value)}" />`
    const tags = [
      `<title>${escape(title)}</title>`,
      meta('name', 'description', description),
      meta('property', 'og:type', page ? 'article' : 'website'),
      meta('property', 'og:locale', 'es_AR'),
      meta('property', 'og:site_name', profile.name),
      meta('property', 'og:title', title),
      meta('property', 'og:description', description),
      meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
      meta('name', 'twitter:title', title),
      meta('name', 'twitter:description', description),
      `<link rel="icon" href="${brand.svg}" type="image/svg+xml" />`,
    ]
    if (canonical) tags.push(`<link rel="canonical" href="${escape(canonical)}" />`, meta('property', 'og:url', canonical))
    if (image) tags.push(
      meta('property', 'og:image', image),
      meta('property', 'og:image:type', socialImage.type),
      meta('property', 'og:image:width', String(socialImage.width)),
      meta('property', 'og:image:height', String(socialImage.height)),
      meta('property', 'og:image:alt', socialImage.alt),
      meta('name', 'twitter:image', image),
      meta('name', 'twitter:image:alt', socialImage.alt),
    )
    if (page) {
      const { srcSet, sizes } = captureStageSources(page.image.src)
      tags.push(`<link rel="preload" as="image" imagesrcset="${escape(srcSet)}" imagesizes="${escape(sizes)}" fetchpriority="high" />`)
    }
    const isHome = pathname === '/'
    const introHead = isHome
      ? '<link rel="preload" as="image" href="/brand/lp.svg" />\n    <link rel="stylesheet" href="/intro/portfolio-intro.css" />\n    <link rel="stylesheet" href="/intro/diagnostic.css" />\n    <script src="/intro/boot.js"></script>'
      : ''
    const introBody = isHome ? [
      '<div class="portfolio-intro" aria-hidden="true">',
      '  <div class="portfolio-intro__curtain"></div>',
      '  <div class="portfolio-intro__mark"></div>',
      '</div>',
    ].join('\n    ') : ''
    const staticContent = [
      '<main class="wrap">',
      '  <h1>' + escape(page?.title ?? profile.name) + '</h1>',
      '  <p>' + escape(description) + '</p>',
      page ? '  <p><a href="/">Volver al portfolio</a></p>' : [
        '  <ul>',
        ...pages.map(item => '    <li><a href="' + escape(item.path) + '">' + escape(item.title) + '</a></li>'),
        '  </ul>',
      ].join('\n'),
      '  <p><a href="' + escape(profile.links.cv) + '">Descargar CV</a></p>',
      '  <p><a href="mailto:' + escape(profile.links.email) + '">Contacto</a></p>',
      '</main>',
    ].join('\n')
    const fallback = '<noscript>' + staticContent + '</noscript>' +
      (isHome ? '\n    <div id="portfolio-fallback" hidden>' + staticContent + '</div>' : '')
    return template
      .replace('<!-- portfolio:fallback -->', fallback + (isHome ? [
        '<aside id="intro-diagnostic" aria-label="Diagnóstico de introducción">',
        '  <details open>',
        '    <summary>Diagnóstico de la intro LP</summary>',
        '    <p>Enviá una captura de este panel. Para una primera visita, abrí el enlace en una pestaña de incógnito nueva.</p>',
        '    <pre id="intro-diagnostic-report" aria-live="polite">El script de cabecera todavía no registró eventos.</pre>',
        '  </details>',
        '</aside>',
      ].join('\n') : ''))
      .replace('<!-- portfolio:intro-head -->', introHead)
      .replace('<!-- portfolio:intro-body -->', introBody)
      .replace(marker, tags.join('\n    '))
  }

  return {
    name: 'portfolio-pages',
    transformIndexHtml(html, context) {
      if (context.server) return htmlFor(html, context.originalUrl?.split('?')[0].replace(/\/$/, '') || '/')
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html']
        if (entry?.type !== 'asset' || typeof entry.source !== 'string') {
          throw new Error('Vite no generó el HTML base del portfolio.')
        }
        const template = entry.source
        const emit = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source })
        entry.source = htmlFor(template, '/')
        for (const page of pages) emit(page.path.slice(1) + '.html', htmlFor(template, page.path))
        emit('robots.txt', 'User-agent: *\nAllow: /\n' + (site ? `Sitemap: ${new URL('/sitemap.xml', site).href}\n` : ''))
        if (site) {
          const urls = ['/', ...pages.map(page => page.path)]
          emit('sitemap.xml',
            '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            urls.map(path => `  <url><loc>${escape(new URL(path, site).href)}</loc></url>`).join('\n') +
            '\n</urlset>\n',
          )
        }
      },
    },
  }
}
