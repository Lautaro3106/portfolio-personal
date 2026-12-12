import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import { App } from './App'
import { claimPortfolioIntro } from './components/PortfolioIntro'
import { ProjectDetail } from './components/ProjectDetail'
import { projectHref, projects } from './config/projects'
import './styles.css'
import './secondary.css'
import './mobile-hero.css'
import './typography.css'


const route = window.location.pathname.replace(/\/+$/, '')
const project = projects.find(item => projectHref(item) === route)

const showIntro = route === '' && !location.hash && claimPortfolioIntro()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {project ? <ProjectDetail project={project} /> : <App showIntro={showIntro} />}
  </StrictMode>,
)

