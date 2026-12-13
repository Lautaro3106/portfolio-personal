import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Braces, Copy, Database, LayoutGrid, List, Mail, PanelsTopLeft, Plus } from 'lucide-react'
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons'
import { editorialEffects } from '../config/effects'
import { profile, stack, stackScope } from '../config/portfolio'
import { StackMap } from './StackMap'
import { useClosingMagnet } from '../effects/useClosingMagnet'
import { HeroAperture } from './HeroAperture'
import { brand } from '../config/brand'
import { useCtaMagnet } from '../effects/aperture'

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
    </>
  )
}

function CVLink() {
  return <a className="button button-outline" href={profile.links.cv} download>Descargar CV <ArrowDown size={17} aria-hidden="true" /></a>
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
  const magnet = useCtaMagnet()
  const [firstName, ...surname] = profile.name.split(' ')
  const [role, specialty] = profile.title.split(' | ')

  return (
    <div className="hero"
      data-entrance={editorialEffects.heroEntrance}>
      <div className="hero-layout wrap">
        <canvas className="contours" aria-hidden="true" />
        <HeroAperture />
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
            <a ref={magnet} className="button button-primary" href="#proyectos" data-magnet={editorialEffects.magneticActions}><span>Explorar proyectos <ArrowUpRight size={19} aria-hidden="true" /></span></a>
            <CVLink />
          </div>
        </div>
      </div>
    </div>
  )
}

export function About() {
  return (
    <div className="about-section">
      <canvas className="contours" aria-hidden="true" />
      <div className="wrap about-grid">
        <div className="about-plate">
          <h2 id="about-title" className="about-title">Sobre mí</h2>
          <svg className="about-drawing" viewBox="0 0 480 340" aria-hidden="true">
            <g stroke="currentColor" fill="none" strokeWidth=".8">
              <path strokeDasharray="4 5" d="M5 50H467M5 288H467M122 0V332M360 0V332M27 169H457M240 13V325" />
              <circle cx="240" cy="169" r="119" />
              <path d="M56 321 169 7M298 321 411 7M39 50h16m-8-8v16m376 230h16m-8-8v16" />
            </g>
            <svg x="115" y="26" width="250" height="286" viewBox="609 219 462 526">
              <g className="about-trace" fill="none" stroke="currentColor" strokeWidth="1.5">
                {[1, 2, 3, 4, 5].map(i => <use key={i} href={brand.svg + '#lp'} x={-i * 9} y={i * 5} />)}
              </g>
              <use href={brand.svg + '#lp'} fill="#d4ff00" x="-8" y="5" />
              <use href={brand.svg + '#lp'} fill="#14191d" />
            </svg>
          </svg>
        </div>
        <div className="about-text">
          <p className="about-lead">{profile.about[0]}</p>
          <p className="about-intent">{profile.about[1]}</p>
          <div>
            <div className="about-scope">
              <span><PanelsTopLeft aria-hidden="true" />Interfaz</span>
              <span><Braces aria-hidden="true" />Lógica</span>
              <span><Database aria-hidden="true" />Datos</span>
            </div>
            <p className="about-education">{profile.about[2]}</p>
          </div>
          <nav className="about-work" aria-label="Especialidades y proyectos">
            <h3>Especialidades</h3>
            <a href="#proyecto-mauti">Aplicaciones web <ArrowUpRight aria-hidden="true" /></a>
            <a href="#proyecto-cipolat">Sistemas de gestión <ArrowUpRight aria-hidden="true" /></a>
            <a href="#proyecto-reportes">Automatizaciones <ArrowUpRight aria-hidden="true" /></a>
          </nav>
        </div>
      </div>
    </div>
  )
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
      {isVisual ? <StackMap /> : (
      <div className="stack-index">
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
  const ref = useClosingMagnet()
  return (
    <section ref={ref} id="contacto" className="contact-section" aria-labelledby="contact-title" data-motion={editorialEffects.contactMotion}>
      <canvas className="closing-contours" aria-hidden="true" />
      <div className="wrap closing-layout">
        <div className="contact-scale" aria-hidden="true">
          <svg viewBox="0 0 240 54" preserveAspectRatio="none" fill="none" stroke="currentColor">
            <path d="M0 45H76L113 8H240M0 53H80L117 16H240" />
            {Array.from({ length: 25 }, (_, i) => (
              <path key={i} d={`M${120 + i * 5} 25v${i % 6 ? 9 : 22}`} />
            ))}
          </svg>
        </div>
        <h2 id="contact-title" className="display-title">
          <a href={'mailto:' + profile.links.email} aria-label="Hablemos por correo">
            <span className="contact-mask"><span>Hablemos</span></span>
            <span className="contact-arrow"><ArrowUpRight aria-hidden="true" /></span>
          </a>
        </h2>
        <div className="contact-body">
          <div className="contact-intro">
            <p>Me interesa conversar sobre oportunidades de desarrollo de software y proyectos en los que pueda aportar como full stack.</p>
            <CVLink />
          </div>
          <div className="contact-channels"><ProfileLinks /></div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const ref = useClosingMagnet()
  return (
    <footer ref={ref} className="site-footer">
      <div className="wrap footer-credit">
        <span>{profile.location}</span>
        <small>© {new Date().getFullYear()}</small>
        <a href="#inicio">Volver al inicio <ArrowUp size={18} aria-hidden="true" /></a>
      </div>
    </footer>
  )
}


