export const maxPdfBytes = 8 * 1024 * 1024
export const maxPdfPages = 30
type TextBlock = { page: number; text: string }
type Vector = Map<string, number>
export type PdfIndex = { name: string; chunks: (TextBlock & { vector: Vector })[]; weights: Vector }
export type Evidence = TextBlock[]

const stopWords = new Set('a an and are as at be by can could did do does for from had has have how i in is it many me of on or please should so tell than that the their them this to under was were what when where which who why will with would you your pdf document'.split(' '))

function terms(text: string) {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((term) => !stopWords.has(term))
    .map((term) => term.length > 4 && term.endsWith('s') ? term.slice(0, -1) : term)
}

function embed(tokens: string[], weights: Vector): Vector {
  const vector: Vector = new Map()
  for (const term of tokens) vector.set(term, (vector.get(term) ?? 0) + 1)
  for (const [term, count] of vector) vector.set(term, (1 + Math.log(count)) * (weights.get(term) ?? 1))
  const length = Math.sqrt([...vector.values()].reduce((sum, value) => sum + value ** 2, 0))
  for (const [term, value] of vector) vector.set(term, value / length)
  return vector
}

export async function readPdf(file: File): Promise<TextBlock[]> {
  if (file.size > maxPdfBytes) throw new Error('Choose a PDF under 8 MB.')
  if (!(await file.slice(0, 1024).text()).includes('%PDF-')) throw new Error('Choose a valid PDF file.')
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
  const { default: worker } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  GlobalWorkerOptions.workerSrc = worker
  const loading = getDocument({
    data: await file.arrayBuffer(),
    stopAtErrors: true,
    useWasm: false,
  })
  try {
    const pdf = await loading.promise
    if (pdf.numPages > maxPdfPages) throw new Error('Choose a PDF with no more than 30 pages.')
    const pages: TextBlock[] = []
    for (let page = 1; page <= pdf.numPages; page++) {
      const { items } = await (await pdf.getPage(page)).getTextContent()
      const text = items.flatMap((item) => 'str' in item ? [item.str] : []).join(' ').trim().slice(0, 20000)
      if (text) pages.push({ page, text })
    }
    if (!pages.length) throw new Error('This PDF has no selectable text. Try a text-based PDF.')
    return pages
  } catch (error) {
    if (error instanceof Error && error.name === 'PasswordException') throw new Error('Choose a PDF without password protection.')
    if (error instanceof Error && error.name === 'InvalidPDFException') throw new Error('This PDF could not be read.')
    throw error
  } finally {
    await loading.destroy()
  }
}

export function chunkPages(pages: TextBlock[]) {
  return pages.flatMap(({ page, text }) => {
    const words = text.split(/\s+/)
    const chunks: TextBlock[] = []
    for (let index = 0; index < words.length; index += 96) {
      chunks.push({ page, text: words.slice(index, index + 120).join(' ') })
      if (index + 120 >= words.length) break
    }
    return chunks
  })
}

export function indexChunks(name: string, chunks: TextBlock[]): PdfIndex {
  const tokenized = chunks.map(({ text }) => terms(text))
  const weights: Vector = new Map()
  for (const tokens of tokenized) {
    for (const term of new Set(tokens)) weights.set(term, (weights.get(term) ?? 0) + 1)
  }
  for (const [term, count] of weights) weights.set(term, 1 + Math.log((chunks.length + 1) / (count + 1)))
  return { name, weights, chunks: chunks.map((chunk, index) => ({ ...chunk, vector: embed(tokenized[index], weights) })) }
}

export function retrieve(index: PdfIndex, question: string) {
  const query = [...new Set(terms(question))]
  const vector = embed(query, index.weights)
  const candidates = index.chunks
    .map((chunk) => {
      const relevance = query.reduce((score, token) => score + (chunk.vector.get(token) ?? 0) * vector.get(token)!, 0)
      return { chunk, relevance }
    })
    .filter(({ relevance }) => relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 8)
  return { query, candidates }
}

export function rerank({ query, candidates }: ReturnType<typeof retrieve>): Evidence {
  const excerpts = candidates.flatMap(({ chunk, relevance }) => {
    const sentences = chunk.text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [chunk.text]
    return sentences.map((sentence) => {
      const text = sentence.trim().slice(0, 430)
      const tokens = new Set(terms(text))
      const matches = query.filter((token) => tokens.has(token)).length
      return { page: chunk.page, text, matches, score: matches + relevance }
    })
  })
  const minimum = query.length > 2 ? 2 : 1
  const unique = [...new Map(excerpts.filter(({ matches }) => matches >= minimum).map((entry) => [entry.text, entry])).values()]
  return unique
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ page, text }) => ({ page, text }))
}

export async function createSamplePdf() {
  const { PDFDocument, StandardFonts } = await import('pdf-lib')
  const document = await PDFDocument.create()
  const font = await document.embedFont(StandardFonts.Helvetica)
  const content = [
    ['Fictional workplace guide', 'Finance policy', 'Expense reports are due within 30 calendar days of the purchase.', 'Receipts are required for purchases over $25.'],
    ['Fictional workplace guide', 'Equipment policy', 'One external monitor per employee is eligible for reimbursement.', 'Employees need manager approval and a receipt for the monitor.'],
  ]
  for (const lines of content) {
    const page = document.addPage()
    lines.forEach((line, index) => page.drawText(line, { font, size: 13, x: 40, y: 780 - index * 28 }))
  }
  const bytes = await document.save()
  return new File([Uint8Array.from(bytes)], 'Fictional Workplace Guide.pdf', { type: 'application/pdf' })
}
