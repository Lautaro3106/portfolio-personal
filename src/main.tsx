import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import { App } from './App'
import { ProjectDetail } from './components/ProjectDetail'
import { projectHref, projects } from './config/projects'
import './styles.css'
import './secondary.css'
import './mobile-hero.css'
import './typography.css'
import './portfolio-v2.css'


const route = window.location.pathname.replace(/\/+$/, '')
const project = projects.find(item => projectHref(item) === route)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {project ? <ProjectDetail project={project} /> : <App />}
  </StrictMode>,
)

