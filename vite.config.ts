import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { portfolioPages } from './build/portfolio-pages.ts'

export default defineConfig(({ command, isPreview, mode }) => ({
  appType: command === 'serve' && !isPreview ? 'spa' : 'mpa',
  plugins: [
    react(),
    tailwindcss(),
    portfolioPages(
      loadEnv(mode, '.', 'PORTFOLIO_').PORTFOLIO_SITE_URL ??
        (command === 'build' && mode === 'production' ? 'https://lautaropautasso.vercel.app' : undefined),
    ),
  ],
}))
