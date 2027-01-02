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

test('Home shows the highlights strip and portfolio metadata', async ({ page }) => {
  await expect(page).toHaveTitle(data.name + ' | ' + data.title)
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', data.description)
  const highlights = page.getByRole('list', { name: 'Portfolio highlights' })
  await expect(highlights.getByRole('listitem')).toHaveCount(4)
  await expect(highlights).toContainText(data.experienceYears)
  await expect(highlights.getByRole('link', { name: data.location + ' Location' })).toHaveAttribute('href', '#about')
  await expect(page.getByRole('region', { name: 'A little about me' })).toHaveCount(0)
  await expect(page.locator('#home').getByAltText('Portrait of Pavan Thorat')).toHaveCount(0)
  await expect(page.locator('#home')).toContainText(data.homeIntroduction)
  await expect(page.locator('#home')).not.toContainText(data.intro)
  await expect(page.locator('#home').getByText(data.title, { exact: true })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Live PDF Q&A' })).toHaveCount(0)
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#projects')).toBeHidden()
})

test('Experience has the matching logo on each company card', async ({ page }) => {
  await page.goto('/#experience')
  for (const { company } of data.experience) {
    const entry = page.locator('#experience article').filter({ has: page.getByRole('heading', { name: new RegExp(company) }) })
    const logo = entry.getByRole('img', { name: company, exact: true })
    const card = entry.locator('.timeline-card')
    await expect(logo).toBeVisible()
    await expect(logo).toHaveJSProperty('complete', true)
    expect(await logo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
    expect((await card.boundingBox())!.width).toBeGreaterThan((await entry.boundingBox())!.width - 30)
  }
})

test('About keeps the portrait, education and contact links', async ({ page }) => {
  await page.goto('/#about')
  await expect(page.locator('#about').getByAltText('Portrait of Pavan Thorat')).toBeVisible()
  await expect(page.locator('#about')).toContainText('Electronics Engineering')
  await expect(page.locator('#about')).toContainText('Evaluation and debugging')
  await expect(page.locator('#contact a[href^="tel:"]')).toBeVisible()
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible()
  await expect(page.locator('#contact a[href^="https://wa.me/"]')).toBeVisible()
  await expect(page.locator('#contact a[href="' + data.links.linkedin + '"]')).toBeVisible()
  await expect(page.locator('#contact form')).toHaveCount(0)
})

test('PDF demo reads the sample, explains the pipeline, and answers from the referenced page', async ({ page }) => {
  const { answer, ask } = await openChat(page)
  await ask('Where is Pavan based?')
  await expect(answer).toContainText(data.location)
  await page.getByRole('link', { name: 'Upload a PDF', exact: true }).click()
  await expect(page).toHaveURL(/#ask-pavan-ai\/pdf$/)
  const chatPage = page.getByRole('region', { name: 'Ask Pavan AI', exact: true })
  const demo = chatPage.getByRole('region', { name: 'Live PDF Q&A' })
  const modes = chatPage.getByRole('group', { name: 'Chat mode' })
  await demo.getByRole('button', { name: 'LLM generation' }).click()
  await expect(demo).toContainText('Local AI mode gives the best passages')
  await demo.getByRole('button', { name: 'Try sample PDF' }).click()
  await expect(demo.getByRole('status')).toContainText('Fictional Workplace Guide.pdf')
  await demo.getByRole('button', { name: 'When are expense reports due?' }).click()
  const answers = demo.getByRole('log', { name: 'PDF chat history' })
  await expect(answers).toContainText('30 calendar days')
  await expect(answers).toContainText('Page 1')
  await expect(demo.getByRole('button', { name: 'Reranking' })).toHaveAttribute('aria-pressed', 'true')
  await modes.getByRole('link', { name: 'Portfolio chat' }).click()
  await expect(answer).toContainText(data.location)
  await expect(demo).toBeHidden()
  await modes.getByRole('link', { name: 'Upload a PDF' }).click()
  await expect(answers).toContainText('30 calendar days')
})

test('PDF demo reads a new uploaded PDF and handles unanswered questions', async ({ page }) => {
  await page.goto('/#pdf-demo')
  await expect(page).toHaveURL(/#ask-pavan-ai\/pdf$/)
  const pdf = await PDFDocument.create()
  pdf.addPage().drawText('The lighthouse token is cobalt-purple.', { x: 32, y: 700 })
  const demo = page.getByRole('region', { name: 'Live PDF Q&A' })
  await expect(demo.getByRole('heading', { name: 'Live PDF Q&A' })).toBeInViewport()
  const file = demo.getByLabel(/Choose a PDF/)
  await file.setInputFiles({ name: 'invalid.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Invalid file') })
  await expect(demo.getByRole('alert')).toHaveText('Choose a valid PDF file.')
  await file.setInputFiles({ name: 'lighthouse.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) })
  await expect(demo.getByRole('status')).toContainText('lighthouse.pdf')
  const input = demo.getByRole('textbox', { name: 'Question about the PDF' })
  await input.fill('What is the lighthouse token?')
  await input.press('Enter')
  await expect(demo.getByRole('log')).toContainText('cobalt-purple')
  await input.fill('How many whales visit Antarctica?')
  await input.press('Enter')
  await expect(demo.getByRole('log')).toContainText('couldn’t find a relevant passage')
})

test('portfolio chat accepts a PDF context and formats the grounded answer', async ({ page }) => {
  await page.goto('/#ask-pavan-ai')
  const pdf = await PDFDocument.create()
  pdf.addPage().drawText('The launch review is due on 12 March. Important owner: platform team.', { x: 32, y: 700 })
  await page.locator('input[aria-label="Attach a PDF"]').setInputFiles({
    name: 'review.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await pdf.save()),
  })
  await expect(page.locator('.chat-pdf-context')).toContainText('review.pdf is ready')
  const input = page.getByRole('textbox', { name: 'Ask anything about Pavan' })
  await input.fill('When is the launch review due?')
  await input.press('Enter')
  const answer = page.getByRole('region', { name: 'Chat history' }).locator('.assistant').last()
  await expect(answer).toContainText('Important')
  await expect(answer).toContainText('Page 1')
  await expect(answer).not.toContainText('**')
  await expect(page.locator('footer')).toBeHidden()
})

test('navigation places Ask Pavan AI after Skills and keeps chat available', async ({ page, isMobile }) => {
  const menu = page.locator('.menu-toggle')
  const nav = page.getByRole('navigation', { name: 'Main' })
  if (isMobile) {
    await menu.click()
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
  } else {
    const main = await page.getByRole('main').boundingBox()
    const rail = await nav.boundingBox()
    const home = await nav.getByRole('link', { name: 'Home', exact: true }).boundingBox()
    const resume = await nav.getByRole('link', { name: 'Download résumé' }).boundingBox()
    expect(rail!.x + rail!.width).toBeLessThan(main!.x)
    expect(home!.x).toBe(resume!.x)
    expect(home!.y).toBeLessThan(resume!.y)
  }
  expect(data.navigation).toHaveLength(7)
  expect(data.navigation[data.navigation.findIndex(({ id }) => id === 'skills') + 1].id).toBe('ask-pavan-ai')
  for (const { id } of data.navigation) {
    if (isMobile) await menu.click()
    const navLink = page.locator('nav a[href="#' + id + '"]')
    await navLink.click()
    await expect(page).toHaveURL(new RegExp('#' + id + '$'))
    await expect(navLink).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#' + id)).toBeVisible()
    await expect(page.locator('main > .workspace-view:not([hidden])')).toHaveCount(1)
    if (id === 'ask-pavan-ai') {
      await expect(page.getByRole('textbox', { name: 'Ask anything about Pavan' })).toBeVisible()
      await expect(launcher(page)).toHaveCount(0)
    } else {
      await expect(launcher(page)).toBeInViewport()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    if (isMobile) await expect(nav).toBeHidden()
  }
  await page.getByText('Read note').first().click()
  await expect(page.getByText(data.learnings[0].takeaway)).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
})

test('Projects showcases FinAssist and the DTC analyzer with linked FinAssist workflows', async ({ page }) => {
  await page.getByRole('link', { name: 'Explore projects' }).click()
  const projects = page.locator('#projects').getByRole('article')
  const workflows = page.getByRole('region', { name: 'Inside FinAssist' })
  const [project, dtc] = data.projects
  await expect(projects).toHaveCount(2)
  await expect(projects.nth(0)).toHaveAccessibleName(project.title)
  await expect(projects.nth(1)).toHaveAccessibleName(dtc.title)
  await expect(workflows.getByRole('link')).toHaveCount(3)
  for (const workflow of project.workflows!.slice(0, 3)) {
    const link = workflows.getByRole('link').filter({ has: page.getByText(workflow.label, { exact: true }) })
    await link.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp('#project/finassist/' + workflow.id + '$'))
    const study = page.getByRole('region', { name: project.title })
    await expect(study.getByRole('heading', { level: 1 })).toHaveText(project.title)
    await expect(study.getByRole('tabpanel')).toContainText(workflow.contribution)
    await expect(study).toContainText(workflow.evaluation)
    await expect(study.locator('.node')).toHaveCount(workflow.steps.length)
    await expect(study.getByRole('region', { name: 'Run the architecture' })).toBeVisible()
    await expect(launcher(page)).toBeInViewport()
    expect(await study.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.reload()
    await expect(study).toBeVisible()
    await page.getByRole('link', { name: 'Back to projects' }).click()
    await expect(projects).toHaveCount(2)
  }
  await projects.nth(0).getByRole('link', { name: 'View case study', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
})

test('legacy FinAssist links and keyboard workflow navigation work', async ({ page }) => {
  await page.goto('/#project/enterprise-ai-search/document-search')
  await expect(page).toHaveURL(/#project\/finassist\/document-search$/)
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

test('former standalone project links open the matching FinAssist tabs', async ({ page }) => {
  for (const [former, current] of [
    ['enterprise-docsearch', 'document-search'],
    ['enterprise-text-to-sql', 'text-to-sql'],
    ['agentic-ai-langgraph', 'agentic-ai'],
  ]) {
    await page.goto('/#project/' + former)
    await expect(page).toHaveURL(new RegExp('#project/finassist/' + current + '$'))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(data.projects[0].title)
  }
})

test('FinAssist architecture demos match the workflow and play step by step', async ({ page }) => {
  await page.goto('/#architecture-demo')
  const demo = page.getByRole('region', { name: 'Run the architecture' })
  await expect(demo).toContainText(data.finAssistDemo.question)
  await demo.getByRole('button', { name: 'Run demo', exact: true }).click()
  await expect(demo.getByRole('status')).toHaveText(data.finAssistDemo.steps[3].text, { timeout: 8000 })
  await expect(demo.getByRole('button', { name: 'Replay demo' })).toBeVisible()

  for (const [index, workflow] of data.projects[0].workflows!.slice(0, 3).entries()) {
    await page.goto('/#project/finassist/' + workflow.id)
    const example = [data.architectureDemo, data.sqlDemo, data.agentDemo][index]
    await expect(demo).toContainText(example.question)
    await demo.getByRole('button', { name: example.steps[2].label, exact: true }).click()
    await expect(demo.getByRole('status')).toHaveText(example.steps[2].text)
  }
})

test('chat follows up from portfolio facts and can open the linked case study', async ({ page }) => {
  const { answer, ask } = await openChat(page)
  const [project] = data.projects
  const workflow = project.workflows!.find(({ id }) => id === 'text-to-sql')!
  await ask('Tell me about Enterprise Text-to-SQL System')
  await expect(answer).toContainText(workflow.summary)
  await expect(answer).toContainText(project.title)
  await page.goto('/#skills')
  await expect(page.getByRole('textbox', { name: 'Ask anything about Pavan' })).toBeVisible()
  await ask('How did you test it?')
  await expect(answer).toContainText(workflow.evaluation)
  await answer.getByRole('link', { name: 'Open Text-to-SQL workflow' }).click()
  await expect(page).toHaveURL(/#project\/finassist\/text-to-sql$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
  await openChat(page)
  await expect(answer).toContainText(workflow.evaluation)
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
  await ask('Where is Pavan based?')
  await expect(answer).toContainText(data.location)
  await expect(answer.getByRole('link', { name: 'About Pavan' })).toHaveAttribute('href', '#about')
})

test('chat progressively types responses with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { answer, ask } = await openChat(page)
  const workflow = data.projects[0].workflows!.find(({ id }) => id === 'document-search')!
  await ask('Tell me about Enterprise DocSearch')
  await expect(answer).toHaveAttribute('data-typing', 'true')
  await expect(answer).toContainText(workflow.summary)
  await expect(answer.getByRole('link', { name: 'Open DocSearch (RAG) workflow' })).toBeVisible()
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
  await page.goto('/#experience')
  await audit()
  await page.goto('/#projects')
  await audit()
  await page.goto('/#project/' + data.projects[0].id)
  await audit()
  await launcher(page).click()
  await audit()
  await page.goto('/#ask-pavan-ai/pdf')
  await page.getByRole('heading', { name: 'Live PDF Q&A' }).waitFor()
  await audit()
})
