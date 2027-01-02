import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { PDFDocument } from 'pdf-lib'
import { portfolio as data } from '../src/portfolio'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText(data.name)
  await page.evaluate(() => document.fonts.ready)
})

test('renders all sections, social links and SEO metadata', async ({ page }) => {
  await expect(page).toHaveTitle(data.name + ' | ' + data.title)
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', data.description)
  await expect(page.locator('#projects article')).toHaveCount(data.projects.length)
  await expect(page.locator('#skills article')).toHaveCount(data.skills.length)
  for (const role of data.experience)
    await expect(page.locator('#experience')).toContainText(role.company)
  await expect(page.locator('html')).toHaveAttribute('data-design', data.design)
  await expect(page.locator('.design-picker')).toHaveCount(0)
  if (data.design === 'ember') {
    await expect(page.locator('.art img')).toHaveJSProperty('complete', true)
    expect(
      await page.locator('.art img').evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0)
  } else if (data.design === 'conversation') {
    await expect(page.getByRole('region', { name: 'Ask Pavan AI' })).toBeVisible()
    await expect(page.locator('#projects')).toBeHidden()
    await expect(page.locator('#skills')).toBeHidden()
    await expect(page.locator('#about')).toBeHidden()
    await expect(page.locator('.option5-shell')).toHaveCount(0)
    await expect(page.locator('#home a[download]')).toHaveCount(0)
    await page.goto('/#about')
    await expect(page.getByAltText('Portrait of Pavan Thorat')).toBeVisible()
    await expect(page.locator('#about')).toContainText('Electronics Engineering')
    await expect(page.locator('#about')).toContainText('Evaluation and debugging')
    await expect(page.locator('main .workspace-view').last().locator('section').first()).toHaveAttribute('id', 'about')
    await expect(page.locator('#about #contact a[href^="tel:"]')).toBeVisible()
    await expect(page.locator('#about #contact a[href^="mailto:"]')).toBeVisible()
    await expect(page.locator('#about #contact a[href^="https://wa.me/"]')).toBeVisible()
    await expect(page.locator('#contact form')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Applied in projects' })).toHaveCount(0)
  } else {
    await expect(
      page.locator(
        data.design === 'orbit' ? '.sky' : data.design === 'terminal' ? '.terminal-art' : '.print',
      ),
    ).toBeVisible()
  }
  for (const url of [data.links.github, data.links.linkedin].filter(Boolean)) {
    await expect(page.locator('#contact a[href="' + url + '"]')).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
})

test('conversation homepage accepts a real question and displays a portfolio-grounded answer', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  await page.getByRole('button', { name: 'How does Enterprise AI Search work?' }).click()
  const history = page.getByRole('region', { name: 'Chat history' })
  await expect(history).toContainText('How does Enterprise AI Search work?')
  await expect(history).toContainText(data.projects[0].summary)
  await page.getByRole('textbox', { name: 'Ask anything about Pavan' }).fill('What is his email?')
  await page.getByRole('button', { name: 'Send question' }).click()
  await expect(history).toContainText(data.links.email)
})

test('chat remembers the workflow and opens its case study directly', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  const question = page.getByRole('textbox', { name: 'Ask anything about Pavan' })
  const history = page.getByRole('region', { name: 'Chat history' })
  await question.fill('How does Text-to-SQL work?')
  await question.press('Enter')
  await expect(history).toContainText('Oracle schema metadata')
  await page.getByRole('link', { name: 'View projects' }).click()
  await expect(page.locator('#projects')).toBeVisible()
  await expect(question).toBeHidden()
  await page.getByRole('link', { name: 'Back to chat' }).click()
  await expect(history).toContainText('Oracle schema metadata')

  await question.fill('How did you test it?')
  await question.press('Enter')
  const answer = history.locator('.assistant').last()
  await expect(answer).toContainText('I compared generated SQL with reference queries')
  await answer.getByRole('link', { name: 'Open Text-to-SQL workflow' }).click()
  await expect(page).toHaveURL(/#project\/enterprise-ai-search\/text-to-sql$/)
  const dialog = page.getByRole('dialog', { name: 'Enterprise AI Search' })
  await expect(dialog.getByRole('tab', { name: 'Text-to-SQL' })).toHaveAttribute('aria-selected', 'true')
  await dialog.getByRole('button', { name: 'Close case study' }).click()
  await expect(dialog).toHaveCount(0)

  await question.fill('Tell me about the DTC analyzer')
  await question.press('Enter')
  await question.fill('How did you validate it?')
  await question.press('Enter')
  await expect(answer).toContainText(data.projects[1].evaluation)
  await expect(answer.getByRole('link', { name: 'Open DTC Intelligent Analyzer case study' })).toHaveAttribute('href', '#project/dtc-intelligent-analyzer')
})

test('chat greets visitors and recognizes naturally worded contact and profile questions', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  const question = page.getByRole('textbox', { name: 'Ask anything about Pavan' })
  const answer = page.getByRole('region', { name: 'Chat history' }).locator('.assistant').last()
  await question.fill('hi')
  await question.press('Enter')
  await expect(answer).toContainText('Hi! I’m Pavan’s portfolio guide.')

  await question.fill('Hey, what does he do?')
  await question.press('Enter')
  await expect(answer).toContainText(data.focus.split(',')[0])
  await expect(answer).toContainText(data.engineeringExperience.toLowerCase())

  await question.fill('Can I get his WhatsApp?')
  await question.press('Enter')
  await expect(answer.getByRole('link', { name: 'Open WhatsApp' })).toHaveAttribute('href', 'https://wa.me/' + data.links.whatsapp)
})

test('chat explains general concepts and expands profile and project follow-ups', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  const field = page.getByRole('textbox', { name: 'Ask anything about Pavan' })
  const answer = page.getByRole('region', { name: 'Chat history' }).locator('.assistant').last()
  async function ask(question: string) {
    await field.fill(question)
    await field.press('Enter')
  }

  await ask('What is RAG?')
  await expect(answer).toContainText('RAG stands for retrieval-augmented generation')
  await expect(answer).not.toContainText('splits documents into chunks')
  await ask('Explain it in detail')
  await expect(answer).toContainText('splits documents into chunks')

  await ask('Tell me about Pavan in detail')
  await expect(answer).toContainText('Electronics Engineering')
  await expect(answer).toContainText('Evaluation and debugging')

  await ask('Explain the DTC analyzer in detail')
  await expect(answer).toContainText('Sentence Transformers and FAISS')
  await expect(answer).toContainText('How it was validated')
  await ask('Where did he deploy it?')
  await expect(answer).toContainText('Amazon EC2')
  await expect(answer.getByRole('link', { name: 'Open AWS deployment workflow' })).toBeVisible()
})

test('featured workflow links survive reload and the fictional demo runs step by step', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  await page.goto('/#projects')
  const featured = page.locator('.featured-project')
  await expect(featured.getByText('What I built')).toBeVisible()
  await featured.getByRole('link', { name: 'Document search' }).click()
  await page.reload()
  const dialog = page.getByRole('dialog', { name: 'Enterprise AI Search' })
  await expect(dialog.getByRole('tab', { name: 'Document search' })).toHaveAttribute('aria-selected', 'true')
  await dialog.getByRole('button', { name: 'Close case study' }).click()
  await expect(dialog).toHaveCount(0)

  const demo = page.getByRole('region', { name: 'Run the architecture' })
  await demo.getByRole('button', { name: 'Run demo', exact: true }).click()
  await expect(demo.getByRole('button', { name: 'Tool selection' })).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.getByRole('button', { name: 'Retrieval' })).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.getByRole('status')).toHaveText(data.architectureDemo.steps[3].text, { timeout: 8000 })
  await expect(demo.getByRole('button', { name: 'Replay demo' })).toBeVisible()
})

test('both projects have their own demos in the list and case study views', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  await page.goto('/#architecture-demo')
  await page.reload()
  const demo = page.getByRole('region', { name: 'Run the architecture' })
  expect(await page.locator('#projects').evaluate((section) => {
    const lastCard = section.querySelector('.project:last-of-type')
    const demo = section.querySelector('#architecture-demo')
    return Boolean(lastCard && demo && (lastCard.compareDocumentPosition(demo) & Node.DOCUMENT_POSITION_FOLLOWING))
  })).toBe(true)
  await demo.getByRole('button', { name: 'DTC Intelligent Analyzer', exact: true }).click()
  await expect(demo).toContainText(data.dtcDemo.question)
  await demo.getByRole('button', { name: 'Retrieve similar records' }).click()
  await expect(demo.getByRole('status')).toHaveText(data.dtcDemo.steps[2].text)

  for (const [index, project] of data.projects.entries()) {
    await page.getByRole('button', { name: 'View case study for ' + project.title }).click()
    const dialog = page.getByRole('dialog', { name: project.title })
    await expect(dialog.getByRole('region', { name: 'Run the architecture' })).toContainText(
      index === 0 ? data.architectureDemo.question : data.dtcDemo.question,
    )
    await dialog.getByRole('button', { name: 'Close case study' }).click()
  }
})

test('chat types its response progressively with motion enabled', async ({ page }) => {
  test.skip(data.design !== 'conversation')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByRole('button', { name: 'How does Enterprise AI Search work?' }).click()
  const answer = page.getByRole('region', { name: 'Chat history' }).locator('.assistant').last()
  await expect(answer).toHaveAttribute('data-typing', 'true')
  await expect(answer).toContainText(data.projects[0].summary)
  await expect(answer.getByRole('link', { name: 'Open Enterprise AI Search case study' })).toBeVisible()
  await expect(answer).not.toHaveAttribute('data-typing', 'true')
})

test('navigation switches views, supports mobile disclosure and returns home', async ({ page, isMobile }) => {
  if (isMobile) {
    const menu = page.locator('.menu-toggle')
    await menu.tap()
    await expect(page.locator('nav')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
  }
  for (const item of data.navigation.slice(1)) {
    if (isMobile) await page.locator('.menu-toggle').tap()
    const link = page.locator('nav a[href="#' + item.id + '"]')
    if (isMobile) await link.tap()
    else await link.click()
    await expect(page).toHaveURL(new RegExp('#' + item.id + '$'))
    await expect(link).toHaveAttribute('aria-current', data.design === 'conversation' ? 'page' : 'location')
    if (data.design === 'conversation') {
      const active = item.id === 'contact' ? 'about' : item.id
      await expect(page.locator('#' + active)).toBeVisible()
      await expect(page.locator('#home')).toBeHidden()
      await expect(page.locator('main > .workspace-view:not([hidden])')).toHaveCount(1)
    }
    if (isMobile) await expect(page.locator('nav')).toBeHidden()
  }
  await page.getByText(data.design === 'conversation' ? 'Back to chat' : 'Back to top').click()
  await expect(page.locator('h1')).toBeInViewport()
  await page.getByText('View projects').click()
  await expect(page.locator('.project').first()).toBeInViewport()
})

test('opens both case studies and restores keyboard focus', async ({ page }) => {
  if (data.design === 'conversation') await page.goto('/#projects')
  for (const [i, project] of data.projects.entries()) {
    const card = page.getByRole('button', { name: 'View case study for ' + project.title })
    await card.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: project.title })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('.node')).toHaveCount(project.steps.length)
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (i === 0) await page.keyboard.press('Escape')
    else await dialog.getByRole('button', { name: 'Close case study' }).click()
    await expect(dialog).toHaveCount(0)
    await expect(card).toBeFocused()
  }
})

test('downloads the generated public PDF', async ({ page, isMobile }) => {
  if (data.design === 'conversation' && isMobile) await page.locator('.menu-toggle').tap()
  const pending = page.waitForEvent('download')
  const name = data.design === 'conversation' ? 'Download résumé' : 'Résumé'
  await page.getByRole('link', { name, exact: true }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe(data.resume)
  const result = await page.request.get('/' + data.resume)
  expect(result.headers()['content-type']).toContain('application/pdf')
  const pdf = await PDFDocument.load(await result.body())
  expect(pdf.getAuthor()).toBe(data.name)
  expect(pdf.getPageCount()).toBe(1)
})

test('theme persists and accessibility checks pass', async ({ page }) => {
  async function audit() {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  }
  await audit()
  const original = data.design === 'studio' ? 'light' : 'dark'
  const alternate = original === 'light' ? 'dark' : 'light'
  await page.getByLabel('Switch to ' + alternate + ' mode').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', alternate)
  await audit()
  await page.getByLabel('Switch to ' + original + ' mode').click()
  if (data.design === 'conversation') await page.goto('/#projects')
  await page.locator('.project button').first().click()
  await audit()
})

test('RAG steps are selectable with motion disabled and can be played and paused', async ({ page }) => {
  test.skip(data.design !== 'orbit')
  const demo = page.getByRole('region', { name: data.ragDemo.title })
  await expect(demo).toHaveAttribute('data-running', 'false')
  await expect(demo.getByRole('button', { name: 'Play RAG animation' })).toBeVisible()
  const startHeight = await page.locator('#home').evaluate((el) => el.clientHeight)
  for (const { label, text } of data.ragDemo.steps) {
    const node = demo.getByRole('button', { name: label, exact: true })
    await node.click()
    await expect(node).toHaveAttribute('aria-pressed', 'true')
    await expect(demo.locator('.rag-message')).toHaveText(text)
    expect(await page.locator('#home').evaluate((el) => el.clientHeight)).toBe(startHeight)
  }
  await demo.getByRole('button', { name: 'Play RAG animation' }).click()
  await expect(demo).toHaveAttribute('data-running', 'true')
  await demo.getByRole('button', { name: 'Pause RAG animation' }).click()
  await expect(demo).toHaveAttribute('data-running', 'false')
})

test('RAG advances automatically and suspends off screen', async ({ page }) => {
  test.skip(data.design !== 'orbit')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  const demo = page.locator('.rag')
  await expect(demo).toHaveAttribute('data-running', 'true')
  await expect(demo.locator('.rag-message')).toHaveText(data.ragDemo.steps[1].text, { timeout: 7000 })
  await page.evaluate(() => document.getElementById('contact')!.scrollIntoView({ behavior: 'instant' }))
  await expect(demo).toHaveAttribute('data-running', 'false')
  await page.evaluate(() =>
    document.querySelector('.stack')!.scrollIntoView({ block: 'center', behavior: 'instant' }),
  )
  await expect(demo).toHaveAttribute('data-running', 'true')
  expect(
    await page
      .locator('.stack li')
      .first()
      .evaluate((el) => {
        const box = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
      }),
  ).toBeTruthy()
})

test('Enterprise AI Search covers four workflows in one accessible dialog', async ({ page }) => {
  if (data.design === 'conversation') await page.goto('/#projects')
  const enterprise = data.projects.find((project) => project.title === 'Enterprise AI Search')!
  await expect(page.getByRole('heading', { name: enterprise.title })).toHaveCount(1)
  await page.getByRole('button', { name: 'View case study for ' + enterprise.title }).click()
  const dialog = page.getByRole('dialog')
  const tabs = dialog.getByRole('tab')
  await expect(tabs).toHaveCount(4)
  await expect(dialog).toContainText(enterprise.role!)
  await tabs.first().focus()
  for (const [index, workflow] of [enterprise, ...enterprise.workflows!].entries()) {
    if (index) await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(index)).toBeFocused()
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true')
    const panel = dialog.getByRole('tabpanel', { name: workflow.label })
    await expect(panel).toContainText(workflow.challenge)
    await expect(panel).toContainText(workflow.evaluation)
    await expect(panel.locator('.diagram li')).toHaveText(workflow.steps.map((s) => s.title))
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
  await page.keyboard.press('Home')
  await expect(tabs.first()).toBeFocused()
  await tabs.nth(2).click()
  await expect(dialog.getByRole('tabpanel')).toContainText('Oracle')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})
