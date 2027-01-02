import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Database, FileText, Layers, ListOrdered, Search, Send, Sparkles, Upload } from 'lucide-react'
import { chunkPages, createSamplePdf, indexChunks, readPdf, rerank, retrieve, type Evidence, type PdfIndex } from './ragLab'
import './rag-demo.css'

const stages = [
  { name: 'Ingestion', Icon: FileText, detail: 'Read text from the PDF and keep the page number for each passage.' },
  { name: 'Chunking', Icon: Layers, detail: 'Split each page into overlapping text passages to retain context across boundaries.' },
  { name: 'Embedding', Icon: Database, detail: 'Turn each passage into a sparse vector of weighted terms. Rare terms carry more weight.' },
  { name: 'Retrieval', Icon: Search, detail: 'Compare the question vector with the indexed passages and keep the closest matches.' },
  { name: 'Reranking', Icon: ListOrdered, detail: 'Score the retrieved sentences again by how well their terms match the question. Keep the strongest evidence.' },
  { name: 'LLM generation', Icon: Sparkles, detail: 'Local AI mode gives the best passages to a language model to draft a reply. Quick answers show the matching excerpts directly.' },
]

type Turn = { question: string; answer: string; evidence: Evidence; mode: string }

export default function PdfRagDemo() {
  const id = useId()
  const [activeStage, setActiveStage] = useState(0)
  const [running, setRunning] = useState(false)
  const [document, setDocument] = useState<PdfIndex | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [question, setQuestion] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [generative, setGenerative] = useState(false)
  const worker = useRef<Worker | undefined>(undefined)
  const history = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  useEffect(() => () => { worker.current?.terminate() }, [])
  useLayoutEffect(() => {
    if (location.hash === '#pdf-demo') {
      window.document.getElementById('pdf-demo')?.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }, [])
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight
  }, [turns])

  async function stage(index: number) {
    setActiveStage(index)
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 290
    await new Promise((resolve) => setTimeout(resolve, duration))
  }

  async function load(file?: File) {
    if (busy.current) return
    busy.current = true
    setRunning(true)
    setError('')
    setMessage('Reading the PDF…')
    try {
      const pdf = file ?? await createSamplePdf()
      await stage(0)
      const pages = await readPdf(pdf)
      await stage(1)
      const chunks = chunkPages(pages)
      await stage(2)
      setDocument(indexChunks(pdf.name, chunks))
      setTurns([])
      setQuestion('')
      setMessage(`Ready to ask questions about ${pdf.name}.`)
    } catch (error) {
      setMessage('')
      setError(error instanceof Error && error.message.startsWith('Choose') ? error.message
        : error instanceof Error && error.message.startsWith('This PDF') ? error.message
        : 'Could not read this PDF. Try another file.')
    } finally {
      setRunning(false)
      busy.current = false
    }
  }

  async function generate(question: string, evidence: Evidence) {
    try {
      const model = worker.current ??= new Worker(new URL('./ragModel.worker.ts', import.meta.url), { type: 'module' })
      return await new Promise<string>((resolve) => {
        const timeout = setTimeout(() => {
          model.terminate()
          worker.current = undefined
          resolve('')
        }, 90000)
        model.onmessage = (event: MessageEvent<{ text: string }>) => {
          clearTimeout(timeout)
          resolve(event.data.text)
        }
        model.onerror = () => {
          clearTimeout(timeout)
          model.terminate()
          worker.current = undefined
          resolve('')
        }
        model.postMessage({ question, evidence })
      })
    } catch {
      return ''
    }
  }

  async function ask(prompt: string) {
    const query = prompt.trim()
    if (!query || !document || busy.current) return
    busy.current = true
    setRunning(true)
    setError('')
    setQuestion('')
    setMessage('Looking up evidence…')
    try {
      await stage(3)
      const candidates = retrieve(document, query)
      await stage(4)
      const evidence = rerank(candidates)
      if (!evidence.length) {
        setTurns((previous) => [...previous, {
          question: query, answer: 'I couldn’t find a relevant passage in this PDF. Try using a term that appears in the document.', evidence, mode: 'Document answer',
        }])
        return
      }
      let answer = ''
      if (generative) {
        setMessage('Preparing the local model and drafting an answer…')
        await stage(5)
        answer = await generate(query, evidence)
        if (!answer) setError('A supported draft wasn’t available. The matching passages are shown below.')
      }
      setTurns((previous) => [...previous, {
        question: query, answer, evidence, mode: answer ? 'Local AI draft' : 'Matching passages',
      }])
    } finally {
      setMessage('')
      setRunning(false)
      busy.current = false
    }
  }

  return (
    <section className="rag-lab panel" aria-labelledby={id + '-title'}>
      <div className="rag-lab-header">
        <div>
          <h2 id={id + '-title'}>Live PDF Q&A</h2>
          <p>Ask questions about a PDF and check the supporting passages.</p>
        </div>
        <button type="button" className="btn" disabled={running} onClick={() => void load()}>Try sample PDF</button>
      </div>
      <div className="rag-lab-body">
        <section aria-labelledby={id + '-pipeline'}>
          <h3 id={id + '-pipeline'}>RAG architecture</h3>
          <ol className="rag-lab-flow" data-running={running}>
            {stages.map(({ name, Icon }, index) => (
              <li key={name}>
                <button type="button" aria-pressed={activeStage === index} onClick={() => setActiveStage(index)}>
                  <Icon size={16} aria-hidden="true" /> {name}
                </button>
                {index < stages.length - 1 && <ArrowRight size={14} aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <p className="rag-lab-stage">{stages[activeStage].detail}</p>
        </section>
        <section className="rag-lab-chat" aria-label="PDF chatbot">
          <label className="rag-upload">
            <Upload size={18} aria-hidden="true" />
            <span>Choose a PDF <small>Selectable text · 8 MB · 30 pages</small></span>
            <input type="file" accept="application/pdf,.pdf" disabled={running} onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              if (file) void load(file)
              event.currentTarget.value = ''
            }} />
          </label>
          <p className="rag-lab-private">Your PDF and questions stay in this browser.</p>
          <label className="rag-lab-toggle">
            <input type="checkbox" checked={generative} disabled={running} onChange={(event) => setGenerative(event.currentTarget.checked)} />
            <span>Draft with local AI <small>Downloads a model on first use (about 100 MB).</small></span>
          </label>
          {document && <p className="rag-lab-file">{document.name}</p>}
          {turns.length > 0 && <div ref={history} className="rag-lab-history" role="log" aria-label="PDF chat history" tabIndex={0}>
            {turns.map(({ question, answer, evidence, mode }, index) => (
              <div className="rag-lab-turn" key={index}>
                <p className="rag-lab-question">{question}</p>
                <strong>{mode}</strong>
                {answer && <p>{answer}</p>}
                {evidence.length > 0 && <ul>
                  {evidence.map(({ page, text }) => <li key={page + text}><strong>Page {page}</strong> {text}</li>)}
                </ul>}
              </div>
            ))}
          </div>}
          {document?.name === 'Fictional Workplace Guide.pdf' && !turns.length && (
            <button type="button" className="rag-lab-example" disabled={running} onClick={() => void ask('When are expense reports due?')}>When are expense reports due?</button>
          )}
          <p className="rag-lab-status" role="status">{message}</p>
          {error && <p className="rag-lab-error" role="alert">{error}</p>}
          <form className="rag-lab-composer" onSubmit={(event) => { event.preventDefault(); void ask(question) }}>
            <input aria-label="Question about the PDF" placeholder="Ask about this PDF…" value={question} maxLength={350} disabled={!document || running} onChange={(event) => setQuestion(event.target.value)} />
            <button type="submit" aria-label="Send PDF question" disabled={!document || running || !question.trim()}><Send size={17} aria-hidden="true" /></button>
          </form>
        </section>
      </div>
    </section>
  )
}
