import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { portfolio as data } from './src/portfolio.ts'
import { createResume } from './scripts/resume.ts'

const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: data.name,
  jobTitle: data.title,
  sameAs: [data.links.github, data.links.linkedin].filter(Boolean),
  knowsAbout: data.skills.map((s) => s.title),
}
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'portfolio-content',
      transformIndexHtml(html) {
        return html
          .replaceAll('__TITLE__', escape(data.name + ' | ' + data.title))
          .replaceAll('__DESCRIPTION__', escape(data.description))
          .replace('__PERSON__', JSON.stringify(person).replaceAll('<', '\\u003c'))
      },
      configureServer(server) {
        server.middlewares.use('/' + data.resume, async (_req, res, next) => {
          try {
            const bytes = await createResume()
            res.setHeader('Content-Type', 'application/pdf')
            res.end(bytes)
          } catch (e) {
            next(e)
          }
        })
      },
      async generateBundle() {
        this.emitFile({ type: 'asset', fileName: data.resume, source: await createResume() })
      },
    },
  ],
})
