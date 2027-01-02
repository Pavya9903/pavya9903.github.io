import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  ArrowLeft,
  BookOpen,
  BriefcaseBusiness,
  BrainCircuit,
  Braces,
  Cpu,
  Database,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Menu,
  MessageSquareText,
  Moon,
  Phone,
  Paperclip,
  Network,
  Search,
  Send,
  Sparkles,
  Sun,
  TestTube,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  siGithub,
  siGooglecloud,
  siHuggingface,
  siLangchain,
  siLinkedin,
  siOpenai,
  siPython,
  siTensorflow,
  type SimpleIcon,
} from 'simple-icons'
import { portfolio as data, type Project } from './portfolio'

import { design, themeKey } from './design'
import { Orbit, Studio, Terminal } from './Scenes'
import { RagFlow } from './RagFlow'
import { ArchitectureDemo } from './ArchitectureDemo'
import { answerPortfolio, type ChatTopic, type PortfolioReply } from './portfolioChat'
import { projectHref, projectTarget, type ProjectTarget } from './projectLinks'
import { chunkPages, indexChunks, readPdf, rerank, retrieve, type Evidence, type PdfIndex } from './ragLab'
const Picker = import.meta.env.DEV && window.top === window ? lazy(() => import('./DesignPicker')) : null
const PdfRagDemo = lazy(() => import('./PdfRagDemo'))
const conversation = design === 'conversation'
const askPageId = 'ask-pavan-ai'
const askRoute = '#' + askPageId
const pdfRoute = askRoute + '/pdf'

function readWorkspacePage(hash: string) {
  if (projectTarget(hash)) return 'case-study'
  if (hash === '#architecture-demo') return 'projects'
  if (hash === '#contact') return 'contact'
  if (hash === pdfRoute || hash === '#pdf-demo') return askPageId
  return data.navigation.find(({ id }) => hash === '#' + id)?.id ?? 'home'
}

const navigationIcons: Record<string, LucideIcon> = {
  home: MessageSquareText,
  projects: Layers,
  about: FileText,
  experience: BriefcaseBusiness,
  skills: BrainCircuit,
  [askPageId]: MessageSquareText,
  contact: Mail,
  learnings: BookOpen,
}

const icons: Record<string, LucideIcon> = {
  database: Database,
  search: Search,
  brain: BrainCircuit,
  route: Network,
  file: FileText,
  globe: Globe,
  message: MessageSquareText,
  layers: Layers,
  code: Braces,
  cpu: Cpu,
  test: TestTube,
}
const stackIcons: Record<string, SimpleIcon> = {
  Python: siPython,
  OpenAI: siOpenai,
  LangChain: siLangchain,
  'Hugging Face': siHuggingface,
  TensorFlow: siTensorflow,
  'Google Cloud': siGooglecloud,
}

function Brand({ icon }: { icon: SimpleIcon }) {
  return (
    icon && (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d={icon.path} />
      </svg>
    )
  )
}

function Socials() {
  return (
    <div className="socials flex flex-wrap items-center">
      {data.links.github && (
        <a href={data.links.github} target="_blank" rel="noreferrer">
          <Brand icon={siGithub} />
          GitHub
          <ArrowUpRight />
        </a>
      )}
      {data.links.linkedin && (
        <a href={data.links.linkedin} target="_blank" rel="noreferrer">
          <Brand icon={siLinkedin} />
          LinkedIn
          <ArrowUpRight />
        </a>
      )}
      {data.links.email && (
        <a href={'mailto:' + data.links.email}>
          <Mail />
          {data.links.email}
          <ArrowUpRight />
        </a>
      )}
      {data.links.phone && (
        <a href={'tel:' + data.links.phone.replaceAll(' ', '')}>
          <Phone />
          {data.links.phone}
          <ArrowUpRight />
        </a>
      )}
      {data.links.whatsapp && (
        <a href={'https://wa.me/' + data.links.whatsapp} target="_blank" rel="noreferrer">
          <MessageCircle />
          WhatsApp
          <ArrowUpRight />
        </a>
      )}
    </div>
  )
}

function AnswerText({ text }: { text: string }) {
  const lines = text
    .replaceAll('**', '')
    .replaceAll('__', '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
  return (
    <div className="ask-answer">
      {lines.map((line, index) => (
        <span className={/^(important|key point|takeaway)\b/i.test(line) ? 'answer-highlight' : undefined} key={index}>
          {line}
        </span>
      ))}
    </div>
  )
}

function Header({ light, toggle, page }: { light: boolean; toggle: () => void; page?: string }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const activeId = page ?? active
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (conversation) return
    const sections = data.navigation.map(({ id }) => document.getElementById(id)).filter((section) => section !== null)
    function update() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3
      const visible = sections.filter((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.32)
      const lastSection = location.hash === '#contact' ? 'contact' : 'about'
      setActive(atEnd ? lastSection : (visible.at(-1)?.id ?? 'home'))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          menu.current?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="shell flex h-full items-center justify-between">
        <a className="mark" aria-label={conversation ? undefined : data.name + ' home'} href="#home" onClick={() => setOpen(false)}>
          {conversation ? (
            <>
              <span className="rail-monogram" aria-hidden="true">PT</span>
              <span className="rail-identity"><strong>Pavan <span>Thorat</span></strong></span>
            </>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 58 40">
              <path
                fill="currentColor"
                d="M1 38 8 2h16c9 0 13 5 11 13-1 8-7 12-15 12h-7l-2 11H1Zm14-19h6q5 0 6-5t-4-5h-6Z"
                fillRule="evenodd"
              />
              <path fill="#ff702f" d="M34 2h24l-2 8h-8l-6 28H32l6-28q0-5-4-8Z" />
            </svg>
          )}
        </a>
        <div className="actions flex items-center">
          <button
            className="icon-btn"
            aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' mode'}
            onClick={toggle}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          {!conversation && <a className="btn header-link" href="#contact">Let’s talk <ArrowUpRight /></a>}
          <button
            ref={menu}
            className="icon-btn menu-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="nav" aria-label="Main" className={open ? 'open' : ''}>
          {data.navigation.map(({ label, id }) => {
            const Icon = navigationIcons[id]
            return (
              <a
                key={id}
                href={'#' + id}
                onClick={() => setOpen(false)}
                aria-current={activeId === id ? (page ? 'page' : 'location') : undefined}
              >
                {conversation && <Icon className="nav-icon" size={18} aria-hidden="true" />}
                {label}
              </a>
            )
          })}
          {conversation && (
            <a className="rail-resume" href={import.meta.env.BASE_URL + data.resume} download onClick={() => setOpen(false)}>
              <Download size={17} aria-hidden="true" /> Download résumé
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}

function Hero({ light }: { light: boolean }) {
  return (
    <section id="home" aria-labelledby="name">
      <div className="hero shell relative flex items-center">
        <div className="hero-copy">
          <p className="eyebrow">{data.title}</p>
          <h1 id="name">
            {design === 'studio' ? (
              <>
                {data.name.split(' ')[0]} <em>{data.name.split(' ').slice(1).join(' ')}</em>
              </>
            ) : (
              data.name
            )}
            <span>.</span>
          </h1>
          <p className="intro">{data.intro}</p>
          <div className="hero-buttons flex flex-wrap">
            <a className="btn primary" href="#projects">
              View projects <ArrowDown />
            </a>
            <a className="btn" href={import.meta.env.BASE_URL + data.resume} download>
              <Download /> Résumé
            </a>
          </div>
          <p className="availability"><span /> Available for opportunities</p>
        </div>
        {design === 'studio' ? (
          <Studio />
        ) : design === 'terminal' ? (
          <Terminal />
        ) : design === 'orbit' ? (
          <>
            <Orbit />
            <RagFlow />
          </>
        ) : (
          <div className="art" aria-hidden="true">
            <img
              width="1540"
              height="1430"
              fetchPriority="high"
              alt=""
              src={import.meta.env.BASE_URL + 'trefoil-' + (light ? 'light' : 'dark') + '.webp'}
            />
          </div>
        )}
      </div>
      <div className="skill-marquee" aria-label="Generative AI skills">
        <div className="skill-marquee-track">
          {[
            ...data.stack,
            'LangGraph',
            'RAG',
            'FAISS',
            'Embeddings',
            'Vector databases',
            'Prompt engineering',
            'Agentic AI',
            'Text-to-SQL',
            ...data.stack,
          ].map((item, index) => (
            <span key={item + index}>{item}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ label, title }: { label: string; title: string }) {
  return (
    <div className="section-title">
      <p className="eyebrow">{label}</p>
      <h2>
        {title}
        <span>.</span>
      </h2>
    </div>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Diagram({ project }: { project: Pick<Project, 'steps'> }) {
  return (
    <ol className="diagram flex items-center" aria-label="Architecture">
      {project.steps.map(({ icon, title }, i) => {
        const Icon = icons[icon]
        return (
          <li key={title}>
            <div className="node">
              <Icon />
            </div>
            {title}
            {i < project.steps.length - 1 && (
              <div className="edge" aria-hidden="true">
                <ArrowRight />
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function CaseStudy({ project, workflowIndex }: ProjectTarget) {
  const [selected, setSelected] = useState(workflowIndex)
  const views = [project, ...(project.workflows ?? [])]
  const view = views[selected]
  function selectWorkflow(index: number) {
    setSelected(index)
    if (projectTarget(location.hash)?.project.id === project.id) {
      history.replaceState(history.state, '', projectHref(project, index))
    }
  }
  return (
    <section className="shell band case-page" aria-labelledby="study-title">
      <a className="case-back" href="#projects"><ArrowLeft size={18} aria-hidden="true" /> Back to projects</a>
      <div className="study">
        <p className="eyebrow">{project.field}</p>
        <h1 id="study-title">{project.title}</h1>
        <p className="case-summary">{project.summary}</p>
        {project.duration && <p className="duration">{project.role} · {project.duration}</p>}
        {project.workflows && (
          <div className="study-tabs" role="tablist" aria-label="Project workflows">
            {views.map(({ label }, index) => (
              <button
                key={label}
                id={'workflow-' + index}
                role="tab"
                aria-selected={index === selected}
                aria-controls="workflow-panel"
                tabIndex={index === selected ? 0 : -1}
                onClick={() => selectWorkflow(index)}
                onKeyDown={(event) => {
                  const keys: Record<string, number> = {
                    ArrowRight: (index + 1) % views.length,
                    ArrowLeft: (index + views.length - 1) % views.length,
                    Home: 0,
                    End: views.length - 1,
                  }
                  const next = keys[event.key]
                  if (next === undefined) return
                  event.preventDefault()
                  selectWorkflow(next)
                  document.getElementById('workflow-' + next)?.focus()
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div
          id="workflow-panel"
          role={project.workflows ? 'tabpanel' : undefined}
          aria-labelledby={project.workflows ? 'workflow-' + selected : undefined}
          tabIndex={project.workflows ? 0 : undefined}
        >
          <div className="case-overview">
            <div>
              <h3>The challenge</h3>
              <p>{view.challenge}</p>
              <h3>My contribution</h3>
              <p>{view.contribution}</p>
            </div>
            <div className="case-architecture">
              <h3>System architecture</h3>
              <Diagram project={view} />
            </div>
          </div>
          <h3>How it works</h3>
          <ol className="steps">
            {view.steps.map((s) => (
              <li key={s.title}>{s.detail}</li>
            ))}
          </ol>
          <h3>Validation</h3>
          <p>{view.evaluation}</p>
          {selected === 0 && project.impact && (
            <>
              <h3>What changed</h3>
              <p>{project.impact}</p>
            </>
          )}
          <Tags items={selected === 0 && project.technologies ? project.technologies : view.tags} />
        </div>
        {conversation && view.id !== 'web-search' && <ArchitectureDemo key={view.id} workflowId={selected ? view.id : undefined} />}
      </div>
    </section>
  )
}

function Projects() {
  return (
    <section id="projects" className="shell band" tabIndex={-1}>
      <SectionTitle {...data.headings.projects} />
      {data.projects.map((project) => (
        <article className="project panel featured-case" key={project.id} aria-labelledby={project.id + '-title'}>
          <div className="featured-overview">
            <div className="project-copy">
              <p className="category">{project.field}</p>
              <h3 id={project.id + '-title'}>{project.title}</h3>
              <p>{project.summary}</p>
              <Tags items={project.tags} />
              <a className="btn primary project-details" href={projectHref(project)}>
                View case study <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
            <Diagram project={project} />
          </div>
          {project.workflows && (
            <section className="featured-workflows" aria-labelledby={project.id + '-workflows'}>
              <h4 id={project.id + '-workflows'}>Inside {project.title.split('–')[0].trim()}</h4>
              <div className="workflow-list">
                {project.workflows.map((workflow, index) => {
                  if (workflow.id === 'web-search') return null
                  const Icon = icons[workflow.steps[0].icon]
                  return (
                    <a className="workflow-card" key={workflow.id} href={projectHref(project, index + 1)}>
                      <Icon size={22} aria-hidden="true" />
                      <strong>{workflow.label}</strong>
                      <p>{workflow.summary}</p>
                      <span>View workflow <ArrowUpRight size={15} aria-hidden="true" /></span>
                    </a>
                  )
                })}
              </div>
            </section>
          )}
        </article>
      ))}
      {conversation && <ArchitectureDemo anchored />}
    </section>
  )
}

function About() {
  return (
    <section id="about" className="shell band about-section">
      <div className="about-photo"><img src={import.meta.env.BASE_URL + 'pavan-thorat-profile.png'} alt="Portrait of Pavan Thorat" width="1024" height="1536" loading="lazy" /></div>
      <div className="about-copy">
        <SectionTitle label="Profile" title="About me" />
        <p>{data.profile.summary}</p>
        {conversation && (
          <dl className="profile-facts">
            <div><dt>Engineering experience</dt><dd>{data.engineeringExperience}</dd></div>
            <div><dt>Current focus</dt><dd>{data.focus}</dd></div>
            <div><dt>Location</dt><dd>{data.location}</dd></div>
            <div><dt>Education</dt><dd>{data.education.degree}, {data.education.school}</dd></div>
          </dl>
        )}
        <ul className="profile-specialties" aria-label="What I work on">
          {data.profile.specialties.map(({ title, detail }) => (
            <li key={title}><strong>{title}</strong><p>{detail}</p></li>
          ))}
        </ul>
        <p>{data.profile.interests}</p>
        <section id="contact" className="about-contact" aria-labelledby="contact-title">
          <h3 id="contact-title">{data.headings.contact.title}</h3>
          <Socials />
        </section>
      </div>
    </section>
  )
}

function AskPavan({ open, setOpen, inline, host, pdfMode }: {
  open: boolean
  setOpen: (open: boolean) => void
  inline: boolean
  host: HTMLDivElement | null
  pdfMode: boolean
}) {
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const messagesRef = useRef<HTMLDivElement>(null)
  const composer = useRef<HTMLInputElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const busy = useRef(false)
  const [messages, setMessages] = useState<(Pick<PortfolioReply, 'text' | 'links'> & {
    role: 'user' | 'assistant'
  })[]>([])
  const [pdfIndex, setPdfIndex] = useState<PdfIndex | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [pdfStatus, setPdfStatus] = useState('')
  const lastTopic = useRef<ChatTopic | undefined>(undefined)
  const pdfInput = useRef<HTMLInputElement>(null)
  async function askGroq(question: string, local: PortfolioReply, evidence?: Evidence): Promise<PortfolioReply | null> {
    if (!data.aiEndpoint) return null
    try {
      const response = await fetch(data.aiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, evidence }),
      })
      if (!response.ok) return null
      const result = await response.json() as { answer?: unknown }
      if (typeof result.answer !== 'string' || !result.answer.trim()) return null
      return { text: result.answer, links: local.links, topic: local.topic }
    } catch {
      return null
    }
  }
  async function attachPdf(file?: File) {
    if (!file || pdfBusy) return
    setPdfBusy(true)
    setPdfStatus('Reading PDF…')
    try {
      const pages = await readPdf(file)
      const index = indexChunks(file.name, chunkPages(pages))
      setPdfIndex(index)
      setPdfStatus(`${file.name} is ready. Questions will use its retrieved passages.`)
    } catch (error) {
      setPdfIndex(null)
      setPdfStatus(error instanceof Error ? error.message : 'Could not read this PDF.')
    } finally {
      setPdfBusy(false)
    }
  }
  async function typeAnswer(answer: PortfolioReply) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setMessages((current) => [...current, { ...answer, role: 'assistant' }])
      return
    }
    const words = answer.text.match(/\S+\s*/g) ?? [answer.text]
    const stride = Math.ceil(words.length / 60)
    setMessages((current) => [...current, { role: 'assistant', text: words.slice(0, stride).join('') }])
    for (let end = stride * 2; end < words.length; end += stride) {
      await new Promise((resolve) => setTimeout(resolve, 32))
      const text = words.slice(0, end).join('')
      setMessages((current) => [...current.slice(0, -1), { role: 'assistant', text }])
    }
    await new Promise((resolve) => setTimeout(resolve, 32))
    setMessages((current) => [...current.slice(0, -1), { ...answer, role: 'assistant' }])
  }
  async function ask(question: string) {
    const text = question.trim().slice(0, 500)
    if (!text || busy.current) return
    busy.current = true
    setInput('')
    setMessages((current) => [...current, { role: 'user', text }])
    setTyping(true)
    try {
      const local = answerPortfolio(text, lastTopic.current)
      if (local.topic) lastTopic.current = local.topic
      // Keep verified, link-rich portfolio answers deterministic. Groq is used for
      // broader questions that are not covered by the structured portfolio data.
      let answer = local
      if (pdfIndex) {
        const evidence = rerank(retrieve(pdfIndex, text))
        if (!evidence.length) {
          answer = { text: `I couldn’t find a relevant passage in ${pdfIndex.name}.\n\nTry a term or phrase that appears in the document.`, links: local.links }
        } else {
          answer = await askGroq(text, local, evidence) ?? {
            text: `Key points from ${pdfIndex.name}\n\n${evidence.map(({ page, text: excerpt }) => `• Page ${page}: ${excerpt}`).join('\n')}`,
            links: local.links,
          }
        }
      } else {
        const needsBroaderAnswer = local.text.startsWith('I can help with Pavan’s work and general AI topics.')
        answer = needsBroaderAnswer ? await askGroq(text, local) ?? local : local
      }
      await typeAnswer(answer)
    } finally {
      busy.current = false
      setTyping(false)
    }
  }
  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages, typing, open, inline, host, pdfMode])
  useEffect(() => {
    if (open && !inline) composer.current?.focus({ preventScroll: true })
  }, [open, inline])
  function closeChat() {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }
  const answering = typing && messages.at(-1)?.role === 'user'
  const chat = (
    <>
      <div className="ask-guide">
        <strong>Ask about Pavan’s work, skills, or experience.</strong>
        <div className="chat-prompts" role="group" aria-label="Suggested questions">
          {data.chatPrompts.map((question) => (
            <button key={question} disabled={typing} onClick={() => void ask(question)}>{question}</button>
          ))}
        </div>
      </div>
      {messages.length > 0 && (
        <div className="ask-messages" ref={messagesRef} role="region" aria-label="Chat history" tabIndex={0}>
          {messages.map(({ role, text, links }, index) => (
            <div key={index} className={'ask-message ' + role} data-typing={typing && index === messages.length - 1 && role === 'assistant' ? true : undefined}>
              <small>{role === 'user' ? 'You' : 'Pavan AI'}</small>
              <AnswerText text={text} />
              {links && (
                <div className="chat-source-links">
                  {links.map(({ label, href }) => (
                    <a href={href} key={href} onClick={() => { if (href.startsWith('#')) setOpen(false) }} download={href === './' + data.resume || undefined}>
                      {label} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          {answering && (
            <div className="ask-message assistant typing" aria-hidden="true"><span /><span /><span /></div>
          )}
        </div>
      )}
      <p className="sr-only" role="status">
        {typing ? 'Pavan AI is responding.' : messages.at(-1)?.text}
      </p>
      <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void ask(input) }}>
        <button type="button" className="chat-upload-button" aria-label={pdfIndex ? 'Replace attached PDF' : 'Attach a PDF'} disabled={typing || pdfBusy} onClick={() => pdfInput.current?.click()}>
          <Paperclip size={18} aria-hidden="true" />
        </button>
        <input ref={pdfInput} className="sr-only" type="file" accept="application/pdf,.pdf" aria-label="Attach a PDF" onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          if (file) void attachPdf(file)
          event.currentTarget.value = ''
        }} />
        <input
          ref={composer}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about Pavan’s work…"
          aria-label="Ask anything about Pavan"
          maxLength={500}
          required
        />
        <button aria-label="Send question" disabled={typing || pdfBusy || !input.trim()}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      {(pdfIndex || pdfStatus) && (
        <div className="chat-pdf-context" role="status">
          <Paperclip size={15} aria-hidden="true" />
          <span>{pdfBusy ? 'Reading PDF…' : pdfStatus || pdfIndex?.name}</span>
          {pdfIndex && !pdfBusy && <button type="button" aria-label="Remove attached PDF" onClick={() => { setPdfIndex(null); setPdfStatus('PDF context removed.') }}><X size={14} aria-hidden="true" /></button>}
        </div>
      )}
    </>
  )
  if (inline) {
    return host && createPortal(
      <div className="ask-inline panel">
        <div className="ask-modes" role="group" aria-label="Chat mode">
          <a href={askRoute} aria-current={!pdfMode ? 'true' : undefined}>
            <MessageSquareText size={17} aria-hidden="true" /> Portfolio chat
          </a>
          <a href={pdfRoute} aria-current={pdfMode ? 'true' : undefined}>
            <Paperclip size={17} aria-hidden="true" /> Upload a PDF
          </a>
        </div>
        <div hidden={pdfMode}>{chat}</div>
        <div hidden={!pdfMode}>
          <Suspense fallback={<p role="status" className="ask-loading">Loading PDF tools…</p>}>
            <PdfRagDemo />
          </Suspense>
        </div>
      </div>,
      host,
    )
  }
  return (
    <>
      <button ref={launcher} className="ask-launcher" aria-label={open ? 'Close Ask Pavan AI' : 'Open Ask Pavan AI'} aria-expanded={open} aria-controls={open ? 'ask-panel' : undefined} onClick={() => setOpen(!open)}>
        <MessageSquareText aria-hidden="true" /><span>Ask Pavan AI</span>
      </button>
      {open && (
        <aside id="ask-panel" className="ask-panel" aria-label="Ask Pavan AI chatbot" onKeyDown={(event) => {
          if (event.key === 'Escape') closeChat()
        }}>
          <header><strong>Ask Pavan AI</strong><button aria-label="Close chatbot" onClick={closeChat}><X aria-hidden="true" /></button></header>
          {chat}
          <a href={pdfRoute} className="ask-pdf-link" onClick={() => setOpen(false)}>
            <Paperclip size={15} aria-hidden="true" /> Upload a PDF
          </a>
        </aside>
      )}
    </>
  )
}

function PortfolioHome() {
  const highlights = [
    { Icon: BriefcaseBusiness, title: data.experienceYears, detail: 'Software engineering', href: '#experience' },
    { Icon: Sparkles, title: 'Generative AI', detail: 'Current focus', href: '#about' },
    { Icon: Network, title: 'RAG & agents', detail: 'Technical expertise', href: '#skills' },
    { Icon: MapPin, title: data.location, detail: 'Location', href: '#about' },
  ]
  return (
    <section id="home" className="shell portfolio-home" aria-labelledby="name">
      <div className="portfolio-hero">
        <div>
          <p className="availability"><span /> Available for opportunities</p>
          <h1 id="name">Pavan <span>Thorat</span></h1>
          <p className="hero-detail">{data.homeIntroduction}</p>
          <div className="hero-buttons flex flex-wrap">
            <a className="btn primary" href="#projects">Explore projects <ArrowRight /></a>
            <a className="btn" href={askRoute}><MessageSquareText aria-hidden="true" /> Ask Pavan AI</a>
          </div>
        </div>
        <div className="hero-system" aria-label="Generative AI capabilities">
          <span><FileText aria-hidden="true" /> DocSearch & RAG</span><span><Network aria-hidden="true" /> Agentic AI</span>
          <div className="hero-chip"><Cpu aria-hidden="true" /><strong>GenAI</strong></div>
          <span><Database aria-hidden="true" /> Text-to-SQL</span><span><Layers aria-hidden="true" /> Enterprise AI</span>
        </div>
      </div>
      <ul className="home-credentials" aria-label="Portfolio highlights">
        {highlights.map(({ Icon, title, detail, href }) => (
          <li key={title}>
            <a href={href}>
              <Icon aria-hidden="true" />
              <span><strong>{title}</strong><small>{detail}</small></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Learnings() {
  return (
    <section id="learnings" className="shell band">
      <SectionTitle label="Technical notes" title="Learnings" />
      <div className="learnings-grid">
        {data.learnings.map(({ title, summary, takeaway, href }, index) => {
          const Icon = [Layers, Network, Database][index]
          return (
            <article key={title} className="panel learning-card">
              <div className="learning-visual"><Icon size={48} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{summary}</p>
              <details><summary>Read note</summary><p>{takeaway}</p></details>
              <a href={href}>Related workflow <ArrowUpRight size={15} aria-hidden="true" /></a>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="shell band experience">
      <div className="career-summary">
        <SectionTitle {...data.headings.experience} />
        <p>{data.background}</p>
      </div>
      <div className="timeline">
        {data.experience.map((job) => (
          <article key={job.company} className="timeline-entry">
            <div className="timeline-card panel">
              <img className="company-logo" src={import.meta.env.BASE_URL + job.logo} alt={job.company} width="96" height="72" />
              <div className="timeline-detail">
                <div className="timeline-heading">
                  <h3>{job.company} <span>· {job.role}</span></h3>
                  <p className="period">{job.period}</p>
                </div>
                <p>{job.summary}</p>
                <Tags items={job.tags} />
              </div>
            </div>
          </article>
        ))}
        <article className="timeline-entry">
          <div className="timeline-card panel">
            <div className="timeline-education"><GraduationCap size={30} aria-hidden="true" /></div>
            <div className="timeline-detail">
              <div className="timeline-heading">
                <h3>{data.education.degree}</h3>
                <p className="period">Education · {data.education.year}</p>
              </div>
              <p>{data.education.school}</p>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="shell band">
      <SectionTitle {...data.headings.skills} />
      <div className="skill-list grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.skills.map(({ title, icon, items }) => {
          const Icon = icons[icon]
          return (
            <article key={title} className="panel skill">
              <Icon />
              <h3>{title}</h3>
              <Tags items={items} />
            </article>
          )
        })}
      </div>
      <p className="languages">
        Languages <span>{data.languages.join(' · ')}</span>
      </p>
    </section>
  )
}

function App() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [hash, setHash] = useState(() => location.hash)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatHost, setChatHost] = useState<HTMLDivElement | null>(null)
  const page = readWorkspacePage(hash)
  const selectedCase = projectTarget(hash)
  const chatPage = page === askPageId
  const pdfMode = hash === pdfRoute || hash === '#pdf-demo'
  const main = useRef<HTMLElement>(null)
  const previousHash = useRef(hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useLayoutEffect(() => {
    const changed = previousHash.current !== hash
    previousHash.current = hash
    const target = projectTarget(hash)
    if (!conversation && !target && !chatPage) return
    if (target) {
      const canonicalHash = projectHref(target.project, target.workflowIndex)
      if (hash !== canonicalHash) history.replaceState(history.state, '', canonicalHash)
    }
    if (hash === '#pdf-demo') history.replaceState(history.state, '', pdfRoute)
    if (chatPage) setChatOpen(false)
    const scrollTarget = hash === '#architecture-demo' ? 'architecture-demo' : page === 'contact' ? 'contact' : null
    if (scrollTarget) {
      document.getElementById(scrollTarget)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    if (changed) main.current?.focus({ preventScroll: true })
  }, [hash, page, chatPage])

  useEffect(() => {
    const theme = light ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
      )
    try {
      localStorage.setItem(themeKey, theme)
    } catch {
      /* Preference is session-only when storage is blocked. */
    }
  }, [light])
  return (
    <>
      <a className="skip" href="#main" onClick={(event) => {
        if (!conversation) return
        event.preventDefault()
        main.current?.focus()
      }}>
        Skip to content
      </a>
      <Header light={light} toggle={() => setLight(!light)} page={conversation || chatPage ? (selectedCase ? 'projects' : page === 'contact' ? 'about' : page) : undefined} />
      <div className="portfolio-content">
        <main id="main" ref={main} tabIndex={-1} className={conversation ? 'workspace-main' : undefined}>
          {selectedCase ? <CaseStudy key={projectHref(selectedCase.project, selectedCase.workflowIndex)} {...selectedCase} /> : chatPage ? (
            <div className="workspace-view">
              <section id={askPageId} className="shell band ask-workspace" aria-labelledby="ask-title">
                <h1 id="ask-title">Ask Pavan AI</h1>
                <div ref={setChatHost} />
              </section>
            </div>
          ) : conversation ? (
            <>
              <div className="workspace-view" hidden={page !== 'home'}><PortfolioHome /></div>
              <div className="workspace-view" hidden={page !== 'projects'}><Projects /></div>
              <div className="workspace-view" hidden={page !== 'experience'}><Experience /></div>
              <div className="workspace-view" hidden={page !== 'skills'}><Skills /></div>
              <div className="workspace-view" hidden={page !== 'about' && page !== 'contact'}><About /></div>
              <div className="workspace-view" hidden={page !== 'learnings'}><Learnings /></div>
            </>
          ) : (
            <>
              <Hero light={light} />
              <Projects />
              <Experience />
              <Skills />
              <About />
              <Learnings />
            </>
          )}
        </main>
        <footer className={'shell flex items-center justify-between' + (chatPage ? ' ask-footer' : '')}>
          <p>© {new Date().getFullYear()} {data.name}</p>
          <a className="inline-flex items-center gap-2" href="#home">
            {page !== 'home' ? 'Back to home' : 'Back to top'} <ArrowUp size={16} />
          </a>
        </footer>
      </div>
      <AskPavan open={chatOpen} setOpen={setChatOpen} inline={chatPage} host={chatHost} pdfMode={pdfMode} />
      {Picker && (
        <Suspense fallback={null}>
          <Picker />
        </Suspense>
      )}
    </>
  )
}

export default App
