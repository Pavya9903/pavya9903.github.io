import { PDFDocument, rgb, PDFName, PDFString } from 'pdf-lib'
import { portfolio as data } from '../src/portfolio.ts'

import fontkit from '@pdf-lib/fontkit'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const load = createRequire(import.meta.url)
export async function createResume() {
  const pdf = await PDFDocument.create()
  pdf.setAuthor(data.name)
  pdf.setTitle(data.name + ' | ' + data.title)
  pdf.registerFontkit(fontkit)
  const font = async (weight: number) =>
    pdf.embedFont(
      await readFile(load.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`)),
      { subset: true },
    )
  const regular = await font(400)
  const bold = await font(700)
  const ink = rgb(0.09, 0.1, 0.13),
    text = rgb(0.23, 0.25, 0.28),
    orange = rgb(0.72, 0.25, 0.04)
  const page = pdf.addPage([595, 842])
  const links = []
  let y = 790
  function line(value: string, size = 10, font = regular, color = text, offset = 0) {
    let row = ''
    for (const word of value.split(' ')) {
      if (font.widthOfTextAtSize(row + ' ' + word, size) > 512 - offset && row) {
        page.drawText(row, { x: 42 + offset, y, font, size, color })
        y -= size * 1.38
        row = ''
      }
      row += (row ? ' ' : '') + word
    }
    page.drawText(row, { x: 42 + offset, y, font, size, color })
    y -= size * 1.38
  }
  function section(title: string) {
    y -= 10
    page.drawLine({
      start: { x: 42, y: y + 12 },
      end: { x: 553, y: y + 12 },
      thickness: 0.6,
      color: rgb(0.84, 0.84, 0.84),
    })
    y -= 7
    line(title.toUpperCase(), 10, bold, orange)
    y -= 5
  }
  line(data.name, 26, bold, ink)
  y += 11
  line(data.title, 13, bold, orange)
  let linkY = 792
  for (const url of [data.links.github, data.links.linkedin, data.links.email].filter(Boolean)) {
    const label = url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')
    const x = 553 - regular.widthOfTextAtSize(label, 9)
    page.drawText(label, { x, y: linkY, font: regular, size: 9, color: ink })
    links.push(
      pdf.context.register(
        pdf.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [x, linkY - 2, 553, linkY + 10],
          Border: [0, 0, 0],
          A: { Type: 'Action', S: 'URI', URI: PDFString.of(url.includes('@') ? 'mailto:' + url : url) },
        }),
      ),
    )
    linkY -= 13
  }
  page.node.set(PDFName.of('Annots'), pdf.context.obj(links))
  y -= 5
  line(data.intro + ' ' + data.background, 10.5)
  section(data.headings.experience.title)
  for (const job of data.experience) {
    line(job.role + '  /  ' + job.company + '     ' + job.period, 11, bold, ink)
    line(job.summary)
    y -= 7
  }
  section(data.headings.projects.title)
  for (const p of data.projects) {
    line([p.title, p.role, p.duration].filter(Boolean).join('     '), 11, bold, ink)
    line(p.summary)
    line(p.resumeDetail ?? p.steps.map((step) => step.detail).join(' ') + ' ' + p.evaluation, 9.6)
    y -= 7
  }
  section(data.headings.skills.title)
  for (const skill of data.skills) {
    page.drawText(skill.title, { x: 42, y, font: bold, size: 9.5, color: ink })
    line(skill.items.join(' · '), 9.5, regular, text, 136)
    y -= 2
  }
  section('Education & languages')
  line(data.education.degree + '  /  ' + data.education.year, 11, bold, ink)
  line(data.education.school)
  y -= 4
  line('Languages  ·  ' + data.languages.join(', '))
  if (y < 18)
    throw new Error('Résumé content no longer fits on one page. Adjust the PDF layout before deploying.')
  return pdf.save()
}
