import { expect, test, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { portfolio as data } from '../src/portfolio'

const launcher = (page: Page) => page.getByRole('button', { name: 'Open Ask Pavan AI', exact: true })

async function openChat(page: Page) {
  await launcher(page).click()
  const field = page.getByRole('textbox', { name: 'Ask anything about Pavan' })
  const answer = page.getByRole('region', { name: 'Chat history' }).locator('.assistant').last()
  return {
    answer,
    async ask(question: string) {
      await field.fill(question)
      await field.press('Enter')
    },
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(data.name)
  await page.evaluate(() => document.fonts.ready)
})

test('Home shows the company logos and portfolio metadata', async ({ page }) => {
  await expect(page).toHaveTitle(data.name + ' | ' + data.title)
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', data.description)
  await expect(page.locator('#home')).toContainText(data.engineeringExperience)
  for (const { company } of data.experience) {
    const logo = page.getByRole('img', { name: company, exact: true })
    await expect(logo).toHaveJSProperty('complete', true)
    expect(await logo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#projects')).toBeHidden()
})

test('About keeps the portrait, education and contact links', async ({ page }) => {
  await page.goto('/#about')
  await expect(page.getByAltText('Portrait of Pavan Thorat')).toBeVisible()
  await expect(page.locator('#about')).toContainText('Electronics Engineering')
  await expect(page.locator('#about')).toContainText('Evaluation and debugging')
  await expect(page.locator('#contact a[href^="tel:"]')).toBeVisible()
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('#contact a[href^="https://wa.me/"]')).toBeVisible()
  await expect(page.locator('#contact a[href="' + data.links.linkedin + '"]')).toBeVisible()
  await expect(page.locator('#contact form')).toHaveCount(0)
})

test('navigation uses six separate views and keeps the chatbot available', async ({ page, isMobile }) => {
  const menu = page.locator('.menu-toggle')
  const nav = page.getByRole('navigation', { name: 'Main' })
  if (isMobile) {
    await menu.click()
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
  }
  expect(data.navigation).toHaveLength(6)
  for (const { id } of data.navigation) {
    if (isMobile) await menu.click()
    const navLink = page.locator('nav a[href="#' + id + '"]')
    await navLink.click()
    await expect(page).toHaveURL(new RegExp('#' + id + '$'))
    await expect(navLink).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#' + id)).toBeVisible()
    await expect(page.locator('main > .workspace-view:not([hidden])')).toHaveCount(1)
    await expect(launcher(page)).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    if (isMobile) await expect(nav).toBeHidden()
  }
  await page.getByText('Read note').first().click()
  await expect(page.getByText(data.learnings[0].takeaway)).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
})

test('Projects shows exactly four cards with filters and independent case studies', async ({ page }) => {
  await page.getByRole('link', { name: 'Explore projects' }).click()
  const cards = page.locator('#projects .project')
  await expect(cards.locator('h3')).toHaveText([
    'Enterprise DocSearch – RAG System',
    'Enterprise Text-to-SQL System',
    'Agentic AI – LangGraph Workflows',
    'FinAssist – AI Financial Assistant',
  ])
  const filters = page.getByRole('group', { name: 'Filter projects by technology' })
  await filters.getByRole('button', { name: 'FAISS', exact: true }).click()
  await expect(cards).toHaveCount(data.projects.filter((project) => project.tags.includes('FAISS')).length)
  await filters.getByRole('button', { name: 'All', exact: true }).click()

  for (const project of data.projects) {
    const card = page.getByRole('link', { name: 'View Details for ' + project.title })
    await card.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp('#project/' + project.id + '$'))
    const study = page.getByRole('region', { name: project.title })
    await expect(study.getByRole('heading', { level: 1 })).toHaveText(project.title)
    await expect(study).toContainText(project.contribution)
    await expect(study).toContainText(project.evaluation)
    await expect(study.locator('.node')).toHaveCount(project.steps.length)
    await expect(study.getByRole('region', { name: 'Run the architecture' })).toBeVisible()
    await expect(launcher(page)).toBeInViewport()
    expect(await study.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.reload()
    await expect(study).toBeVisible()
    await page.getByRole('link', { name: 'Back to projects' }).click()
    await expect(cards).toHaveCount(4)
  }
})

test('legacy FinAssist links and keyboard workflow navigation work', async ({ page }) => {
  await page.goto('/#project/enterprise-ai-search/document-search')
  const project = data.projects.find(({ id }) => id === 'finassist')!
  const tabs = page.getByRole('tab')
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await tabs.nth(1).focus()
  await page.keyboard.press('Home')
  for (const [index, view] of [project, ...project.workflows!].entries()) {
    if (index) await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(index)).toBeFocused()
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true')
    const panel = page.getByRole('tabpanel', { name: view.label })
    await expect(panel).toContainText(view.challenge)
    await expect(panel).toContainText(view.evaluation)
    await expect(panel.locator('.diagram li')).toHaveText(view.steps.map((step) => step.title))
  }
  await page.reload()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
})

test('architecture demos can be selected or played step by step', async ({ page }) => {
  await page.goto('/#projects')
  const demo = page.getByRole('region', { name: 'Run the architecture' })
  for (const [index, project] of data.projects.entries()) {
    await demo.getByRole('button', { name: project.title, exact: true }).click()
    const example = [data.architectureDemo, data.sqlDemo, data.agentDemo, data.finAssistDemo][index]
    await expect(demo).toContainText(example.question)
    await demo.getByRole('button', { name: example.steps[2].label, exact: true }).click()
    await expect(demo.getByRole('status')).toHaveText(example.steps[2].text)
  }
  await demo.getByRole('button', { name: data.projects[0].title, exact: true }).click()
  await demo.getByRole('button', { name: 'Run demo', exact: true }).click()
  await expect(demo.getByRole('status')).toHaveText(data.architectureDemo.steps[3].text, { timeout: 8000 })
  await expect(demo.getByRole('button', { name: 'Replay demo' })).toBeVisible()
})

test('chat follows up from portfolio facts and can open the linked case study', async ({ page }) => {
  const { answer, ask } = await openChat(page)
  const project = data.projects[1]
  await ask('Tell me about Enterprise Text-to-SQL System')
  await expect(answer).toContainText(project.summary)
  await page.goto('/#skills')
  await expect(page.getByRole('textbox', { name: 'Ask anything about Pavan' })).toBeVisible()
  await ask('How did you test it?')
  await expect(answer).toContainText(project.evaluation)
  await answer.getByRole('link', { name: 'Open ' + project.title + ' case study' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
  await openChat(page)
  await expect(answer).toContainText(project.evaluation)
})

test('chat handles greetings, general questions, and detailed profile and contact requests', async ({ page }) => {
  const { answer, ask } = await openChat(page)
  await ask('hi')
  await expect(answer).toContainText('Hi! I’m Pavan’s portfolio guide.')
  await ask('What is RAG?')
  await expect(answer).toContainText('RAG stands for retrieval-augmented generation')
  await ask('Explain it in detail')
  await expect(answer).toContainText('splits documents into chunks')
  await ask('Tell me about Pavan in detail')
  await expect(answer).toContainText('Electronics Engineering')
  await ask('Can I get his WhatsApp?')
  await expect(answer.getByRole('link', { name: 'Open WhatsApp' })).toHaveAttribute('href', 'https://wa.me/' + data.links.whatsapp)
  await ask('What is his email?')
  await expect(answer).toContainText(data.links.email)
})

test('chat progressively types responses with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { answer, ask } = await openChat(page)
  const project = data.projects[0]
  await ask('Tell me about Enterprise DocSearch')
  await expect(answer).toHaveAttribute('data-typing', 'true')
  await expect(answer).toContainText(project.summary)
  await expect(answer.getByRole('link', { name: 'Open ' + project.title + ' case study' })).toBeVisible()
  await expect(answer).not.toHaveAttribute('data-typing', 'true')
})

test('downloads the single-page résumé', async ({ page, isMobile }) => {
  if (isMobile) await page.locator('.menu-toggle').click()
  const pending = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download résumé', exact: true }).click()
  expect((await pending).suggestedFilename()).toBe(data.resume)
  const result = await page.request.get('/' + data.resume)
  expect(result.headers()['content-type']).toContain('application/pdf')
  const pdf = await PDFDocument.load(await result.body())
  expect(pdf.getAuthor()).toBe(data.name)
  expect(pdf.getPageCount()).toBe(1)
})

test('theme persists and representative views pass accessibility audits', async ({ page }) => {
  async function audit() {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  }
  await audit()
  await page.getByLabel('Switch to light mode').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await audit()
  await page.getByLabel('Switch to dark mode').click()
  await page.goto('/#project/' + data.projects[0].id)
  await audit()
  await launcher(page).click()
  await audit()
})
