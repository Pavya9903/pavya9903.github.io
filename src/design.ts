import { portfolio } from './portfolio'

export const designs = ['ember', 'orbit', 'studio', 'terminal', 'conversation'] as const
export type Design = (typeof designs)[number]
const requested = import.meta.env.DEV ? new URLSearchParams(location.search).get('design') : null
export const design = designs.find((name) => name === requested) ?? portfolio.design
export const themeKey = design === 'ember' ? 'theme' : design + '-theme'
const root = document.documentElement
root.dataset.design = design
root.dataset.theme = design === 'studio' ? 'light' : 'dark'
try {
  const saved = localStorage.getItem(themeKey)
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved
} catch {
  /* Storage may be disabled. */
}
