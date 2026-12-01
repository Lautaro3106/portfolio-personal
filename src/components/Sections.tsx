import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Copy, LayoutGrid, List, Mail, Plus } from 'lucide-react'
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { editorialEffects } from '../config/effects'
import { profile, stack, stackScope } from '../config/portfolio'
import { updateScene, useScrollScene } from '../effects/useScrollScene'
import { BrandMark } from './BrandMark'
import { HeroAperture } from './HeroAperture'
import { brand } from '../config/brand'
import { moveMagnet, resetMagnet, useHeroAperture } from '../effects/aperture'

function SocialIcon({ icon }: { icon: typeof faGithub }) {
  const [width, height, , , path] = icon.icon
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox={`0 0 ${width} ${height}`} fill="currentColor">
      {Array.isArray(path) ? path.map((part) => <path key={part} d={part} />) : <path d={path} />}
    </svg>
  )
}

function ProfileLinks() {
  const { email, github, linkedin } = profile.links
  const [feedback, setFeedback] = useState('')

  async function copyEmail() {
    setFeedback('')
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Correo copiado.')
    } catch {
      setFeedback('No se pudo copiar. Podés seleccionar la dirección de correo.')
    }
  }

  return (
    <>
      <ul className="profile-links">
        <li><a href={linkedin}><SocialIcon icon={faLinkedin} />LinkedIn<ArrowUpRight size={16} aria-hidden="true" /></a></li>
        <li><a href={github}><SocialIcon icon={faGithub} />GitHub<ArrowUpRight size={16} aria-hidden="true" /></a></li>
        <li className="contact-email">
          <a href={`mailto:${email}`}><Mail size={17} aria-hidden="true" /><span>{email}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
          <button type="button" onClick={copyEmail} aria-label="Copiar correo"><Copy size={17} aria-hidden="true" /><span>Copiar</span></button>
        </li>
      </ul>
      <p className="contact-feedback" role="status">{feedback}</p>
      <p className="contact-location">{profile.location}</p>
    </>
  )
}

function CVLink() {
  return <a className="button button-outline" href={profile.links.cv} download>Descargar CV <ArrowDown size={17} aria-hidden="true" /></a>
}
function updateHeroTravel(element: HTMLElement) {
  const bounds = element.getBoundingClientRect()
  element.style.setProperty('--hero-travel', String(Math.max(0, Math.min(1, -bounds.top / bounds.height))))
}

function RevealWord({ word }: { word: string }) {
  return (
    <span className="name-mask" aria-hidden="true">
      <b>{Array.from(word, (letter, index) => (
        <i key={index} style={{ animationDelay: `${index * 25}ms` }}>{letter === ' ' ? '\u00a0' : letter}</i>
      ))}</b>
    </span>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  useScrollScene(ref, editorialEffects.heroScroll, updateHeroTravel)
  const aperture = useHeroAperture(ref)
  const [firstName, ...surname] = profile.name.split(' ')
  const [role, specialty] = profile.title.split(' | ')

  return (
    <section id="inicio" ref={ref} className="hero" aria-labelledby="hero-title"
      data-entrance={editorialEffects.heroEntrance}>
      <div className="hero-layout wrap">
        <HeroAperture aperture={aperture} />
        <div className="mobile-hero-backdrop" style={{ maskImage: `url("${brand.svg}")` }} aria-hidden="true" />
        <h1 id="hero-title" className="hero-name" aria-label={profile.name}>
          <RevealWord word={firstName} />
          <RevealWord word={surname.join(' ')} />
        </h1>
        <div className="hero-bottom">
          <div>
            <p className="hero-role">{role} | <strong>{specialty}</strong></p>
            <p className="hero-description">{profile.description}</p>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#proyectos" data-magnet={editorialEffects.magneticActions} onPointerMove={editorialEffects.magneticActions ? moveMagnet : undefined} onPointerLeave={editorialEffects.magneticActions ? resetMagnet : undefined}><span>Explorar proyectos <ArrowUpRight size={19} aria-hidden="true" /></span></a>
            <CVLink />
          </div>
        </div>
      </div>
    </section>
  )
}

export function About() {
  const ref = useRef<HTMLElement>(null)
  useScrollScene(ref, editorialEffects.narrativeScroll, updateScene)

  return (
    <section id="perfil" ref={ref} className="about-section" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <h2 id="about-title" className="about-title">Sobre mí</h2>
        <div className="about-text">
          <p className="about-lead">{profile.about[0]}</p>
          <div className="about-description">
            {profile.about.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </div>
    </section>
  )
}

const stackIcons: Record<string, string> = {
  React: 'react',
  TypeScript: 'typescript',
  JavaScript: 'javascript',
  HTML: 'html5',
  CSS: 'css3',
  'Node.js': 'nodejs',
  NestJS: 'nestjs',
  MySQL: 'mysql',
  PostgreSQL: 'postgresql',
  'Supabase Auth': 'supabase',
  'Supabase Storage': 'supabase',
  Python: 'python',

}

const stackViews = [
  { id: 'lista', title: 'Lista', Icon: List },
  { id: 'visual', title: 'Visual', Icon: LayoutGrid },
] as const

export function Stack() {
  const [view, setView] = useState<'lista' | 'visual'>('visual')
  const isVisual = view === 'visual'
  return (
    <section id="stack" className={'stack-section wrap' + (isVisual ? ' stack-section-visual' : '')} aria-labelledby="stack-title">
      <div className="stack-heading">
        <h2 id="stack-title" className="display-title">Stack<br /> tecnológico</h2>
        <p className="stack-scope">{stackScope}</p>
        <fieldset className="stack-view-picker">
          <legend className="sr-only">Vista del stack tecnológico</legend>
          {stackViews.map(({ id, title, Icon }) => (
            <label key={id}>
              <input type="radio" name="stack-view" value={id} checked={view === id} onChange={() => setView(id)} />
              <span><Icon size={17} aria-hidden="true" />{title}</span>
            </label>
          ))}
        </fieldset>
      </div>
      {isVisual ? (
        <div className="stack-exhibit stack-view-panel">
          {stack.map(({ title, items }) => (
            <div key={title} className="stack-exhibit-row">
              <h3>{title}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>
                    {stackIcons[item] && <img className={'stack-icon stack-icon-' + stackIcons[item]} width="26" height="26" loading="lazy" decoding="async"
                      src={import.meta.env.BASE_URL + 'tecnologias/' + stackIcons[item] + '.svg'} alt="" />}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
      <div className="stack-index stack-view-panel">
        {stack.map(({ title, items }, index) => (
          <details key={title} name="stack-category" open={index === 0}>
            <summary>{title}<Plus aria-hidden="true" size={24} /></summary>
            <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
          </details>
        ))}
      </div>)}
    </section>
  )
}

export function Contact() {
  return (
    <section id="contacto" className="contact-section" aria-labelledby="contact-title" data-motion={editorialEffects.contactMotion}>
      <div className="wrap">
        <h2 id="contact-title" className="display-title"><span className="contact-mask"><span>Hablemos</span></span><ArrowUpRight aria-hidden="true" /></h2>
        <div className="contact-body">
          <p>Me interesa conversar sobre oportunidades de desarrollo de software y proyectos en los que pueda aportar como full stack.</p>
          <div className="contact-channels"><ProfileLinks /><CVLink /></div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="site-footer wrap">
      <span className="footer-identity" role="img" aria-label={profile.name}><BrandMark className="brand-mark" /></span>
      <a href="#inicio">Volver al inicio <ArrowUp size={16} aria-hidden="true" /></a>
    </footer>
  )
}


