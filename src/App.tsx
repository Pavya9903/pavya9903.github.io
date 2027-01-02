import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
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
  MessageCircle,
  Menu,
  MessageSquareText,
  Moon,
  Phone,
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
const Picker = import.meta.env.DEV && window.top === window ? lazy(() => import('./DesignPicker')) : null
const conversation = design === 'conversation'
function readWorkspacePage() {
  if (projectTarget(location.hash) || location.hash === '#architecture-demo') return 'projects'
  return data.navigation.find(({ id }) => location.hash === '#' + id)?.id ?? 'home'
}

const navigationIcons: Record<string, LucideIcon> = {
  home: MessageSquareText,
  projects: Layers,
  about: FileText,
  experience: BriefcaseBusiness,
  skills: BrainCircuit,
  contact: Mail,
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

function Header({ light, toggle, page }: { light: boolean; toggle: () => void; page?: string }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const activeId = page ?? active
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (conversation) return
    const sections = data.navigation.map(({ id }) => document.getElementById(id)!)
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
              <span className="rail-identity"><strong>{data.name}</strong><small>{data.title}</small></span>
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
          <a className="btn header-link" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight />
          </a>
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
                {conversation && <Icon size={18} aria-hidden="true" />}
                {conversation && id === 'home' ? 'Ask Pavan AI' : label}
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

function CaseStudy({ project, workflowIndex, close }: ProjectTarget & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(workflowIndex)
  const views = [project, ...(project.workflows ?? [])]
  const view = views[selected]
  function selectWorkflow(index: number) {
    setSelected(index)
    if (projectTarget(location.hash)?.project.id === project.id) {
      history.replaceState(history.state, '', projectHref(project, index))
    }
  }
  // Close before unmount so the browser can return focus to the opener.
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      aria-labelledby="study-title"
    >
      <div className="study">
        <button className="icon-btn" aria-label="Close case study" onClick={close}>
          <X />
        </button>
        <p className="eyebrow">{project.field}</p>
        <h2 id="study-title">{project.title}</h2>
        <p className="duration">
          {project.role ?? 'Project duration'}{' '}
          <span className="whitespace-nowrap">· {project.duration}</span>
        </p>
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
          <h3>The challenge</h3>
          <p>{view.challenge}</p>
          {selected === 0 && (
            <>
              <h3>My contribution</h3>
              <p>{project.contribution}</p>
            </>
          )}
          <h3>System architecture</h3>
          <Diagram project={view} />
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
        {conversation && <ArchitectureDemo project={project} />}
      </div>
    </dialog>
  )
}

function Projects() {
  const [selected, select] = useState<ProjectTarget | null>(() => projectTarget(location.hash))
  const [filter, setFilter] = useState('All')
  const openedFromPage = useRef(false)
  useEffect(() => {
    function readCaseLink(event: HashChangeEvent) {
      const next = projectTarget(location.hash)
      if (!projectTarget(new URL(event.oldURL).hash)) openedFromPage.current = Boolean(next)
      if (!next) openedFromPage.current = false
      select(next)
    }
    window.addEventListener('hashchange', readCaseLink)
    return () => window.removeEventListener('hashchange', readCaseLink)
  }, [])
  function closeCase() {
    select(null)
    if (!projectTarget(location.hash)) return
    if (openedFromPage.current) {
      history.back()
      return
    }
    history.replaceState(history.state, '', '#projects')
    requestAnimationFrame(() => {
      const heading = document.getElementById('projects')
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView()
    })
  }
  const filters = ['All', ...Array.from(new Set(data.projects.flatMap((project) => project.tags))).slice(0, 5)]
  const projects = filter === 'All' ? data.projects : data.projects.filter((project) => project.tags.includes(filter))
  return (
    <section id="projects" className="shell band" tabIndex={-1}>
      <div className="project-heading">
        <SectionTitle {...data.headings.projects} />
        <div className="project-filters" role="group" aria-label="Filter projects by technology">
          {filters.map((item) => (
            <button key={item} aria-pressed={filter === item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="project-list grid gap-6 md:grid-cols-2">
        {projects.map((project) => {
          const featured = conversation && project.featured
          return (
            <article key={project.id} className={'project panel relative flex flex-col' + (featured ? ' featured-project' : '')}>
              <Diagram project={project} />
              <div className="project-copy flex grow flex-col items-start">
                <p className="category">{project.field}</p>
                <h3>{project.title}</h3>
                {featured ? (
                  <dl className="case-brief">
                    <div><dt>Problem</dt><dd>{featured.problem}</dd></div>
                    <div><dt>What I built</dt><dd>{featured.contribution}</dd></div>
                    <div><dt>How I validated it</dt><dd>{featured.validation}</dd></div>
                  </dl>
                ) : <p className="grow">{project.summary}</p>}
                {conversation && project.workflows && (
                  <div className="workflow-links" aria-label={project.title + ' workflows'} role="group">
                    {project.workflows.map(({ id, label }, index) => (
                      <a key={id} href={projectHref(project, index + 1)}>{label} <ArrowUpRight size={14} aria-hidden="true" /></a>
                    ))}
                  </div>
                )}
                <Tags items={project.tags} />
                <button
                  className="inline-flex items-center gap-2"
                  aria-label={'View case study for ' + project.title}
                  onClick={() => select({ project, workflowIndex: 0 })}
                >
                  View case study <ArrowUpRight size={18} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {conversation && <ArchitectureDemo />}
      {selected && <CaseStudy key={projectHref(selected.project, selected.workflowIndex)} {...selected} close={closeCase} />}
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

function AskPavan({ inline = false }: { inline?: boolean }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const messagesRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const [messages, setMessages] = useState<(Pick<PortfolioReply, 'text' | 'links'> & {
    role: 'user' | 'assistant'
  })[]>([])
  const lastTopic = useRef<ChatTopic | undefined>(undefined)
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
      const answer = answerPortfolio(text, lastTopic.current)
      if (answer.topic) lastTopic.current = answer.topic
      await typeAnswer(answer)
    } finally {
      busy.current = false
      setTyping(false)
    }
  }
  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages, typing, open])
  const answering = typing && messages.at(-1)?.role === 'user'
  const chat = (
    <>
      {messages.length > 0 && (
        <div className="ask-messages" ref={messagesRef} role="region" aria-label="Chat history" tabIndex={0}>
          {messages.map(({ role, text, links }, index) => (
            <div key={index} className={'ask-message ' + role} data-typing={typing && index === messages.length - 1 && role === 'assistant' ? true : undefined}>
              <small>{role === 'user' ? 'You' : 'Pavan AI'}</small>
              <p>{text}</p>
              {links && (
                <div className="chat-source-links">
                  {links.map(({ label, href }) => (
                    <a href={href} key={href} download={href === './' + data.resume || undefined}>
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
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about Pavan’s work…"
          aria-label="Ask anything about Pavan"
          maxLength={500}
          required
        />
        <button aria-label="Send question" disabled={typing || !input.trim()}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </>
  )
  if (inline) return (
    <section id="home" className="shell chat-home" aria-labelledby="name">
      <div className="chat-masthead">
        <p className="eyebrow">{data.title}</p>
        <h1 id="name">{data.name}</h1>
      </div>
      <section className="chat-thread" aria-labelledby="chat-title">
        <div className="chat-opening">
          <span className="chat-avatar" aria-hidden="true"><Sparkles size={21} /></span>
          <div>
            <h2 id="chat-title">Ask Pavan AI</h2>
            <p>{data.intro}</p>
          </div>
        </div>
        <div className="chat-prompts" role="group" aria-label="Suggested questions">
          {data.chatPrompts.map((question) => (
            <button key={question} disabled={typing} onClick={() => void ask(question)}>
              {question} <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
        {chat}
      </section>
      <div className="chat-home-links">
        <p className="availability"><span /> Available for opportunities</p>
        <a href="#projects">View projects <ArrowDown size={16} aria-hidden="true" /></a>
      </div>
    </section>
  )
  return <>
    <button className="ask-launcher" aria-label={open ? 'Close Ask Pavan AI' : 'Open Ask Pavan AI'} onClick={() => setOpen(!open)}><MessageSquareText /><span>ASK PAVAN AI</span></button>
    {open && <aside className="ask-panel" aria-label="Ask Pavan AI chatbot">
      <header><div><strong>Ask Pavan AI</strong><small><span /> grounded assistant</small></div><button aria-label="Close chatbot" onClick={() => setOpen(false)}><X /></button></header>
      <div className="ask-guide"><strong>✦ Welcome — I’m Pavan’s AI portfolio guide.</strong><p>Explore projects, expertise and experience through a guided conversation.</p><div className="ask-guide-topics"><button onClick={() => ask('Show my projects')}>My projects</button><button onClick={() => ask('What is my expertise?')}>My expertise</button><button onClick={() => ask('Tell me about Pavan')}>About Pavan</button></div><div className="ask-guide-architecture"><button onClick={() => ask('Explain Enterprise AI Search')}><b>⌕</b><span><strong>Enterprise AI Search</strong><small>LLMs · RAG · citations · Text-to-SQL</small></span></button><button onClick={() => ask('Explain the RAG architecture')}><b>◇</b><span><strong>RAG architecture</strong><small>Retrieve → ground → generate</small></span></button><button onClick={() => ask('Explain Agentic AI skills')}><b>✦</b><span><strong>Agentic AI</strong><small>LangGraph · tools · state</small></span></button></div></div>
      {chat}
    </aside>}
  </>
}

function Experience() {
  return (
    <section id="experience" className="shell band experience grid lg:grid-cols-[36%_1fr]">
      <div className="career-summary">
        <SectionTitle {...data.headings.experience} />
        <p>{data.background}</p>
      </div>
      <div className="timeline">
        {data.experience.map((job) => (
          <article key={job.company}>
            <p className="period">{job.period}</p>
            <div className="timeline-detail">
              <h3>{job.role} <span>at {job.company}</span></h3>
              <p>{job.summary}</p>
              <Tags items={job.tags} />
            </div>
          </article>
        ))}
        <article>
          <p className="period flex items-center gap-2">
            <GraduationCap size={18} />
            Education · {data.education.year}
          </p>
          <div className="timeline-detail">
            <h3>{data.education.degree}</h3>
            <p>{data.education.school}</p>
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
  const [page, setPage] = useState(readWorkspacePage)
  const main = useRef<HTMLElement>(null)
  const previousPage = useRef(page)
  useEffect(() => {
    if (!conversation) return
    const update = () => setPage(readWorkspacePage())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useLayoutEffect(() => {
    if (!conversation) return
    const changed = previousPage.current !== page
    previousPage.current = page
    if (projectTarget(location.hash)) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const scrollTarget = location.hash === '#architecture-demo' ? 'architecture-demo' : page === 'contact' ? 'contact' : null
    if (scrollTarget) {
      document.getElementById(scrollTarget)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    if (changed) main.current?.focus({ preventScroll: true })
  }, [page])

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
      <Header light={light} toggle={() => setLight(!light)} page={conversation ? page : undefined} />
      <div className="portfolio-content">
        <main id="main" ref={main} tabIndex={-1} className={conversation ? 'workspace-main' : undefined}>
          {conversation ? (
            <>
              <div className="workspace-view" hidden={page !== 'home'}><AskPavan inline /></div>
              <div className="workspace-view" hidden={page !== 'projects'}><Projects /></div>
              <div className="workspace-view" hidden={page !== 'experience'}><Experience /></div>
              <div className="workspace-view" hidden={page !== 'skills'}><Skills /></div>
              <div className="workspace-view" hidden={page !== 'about' && page !== 'contact'}><About /></div>
            </>
          ) : (
            <>
              <Hero light={light} />
              <Projects />
              <Experience />
              <Skills />
              <About />
            </>
          )}
        </main>
        <footer className="shell flex items-center justify-between">
          <p>© {new Date().getFullYear()} {data.name}</p>
          <a className="inline-flex items-center gap-2" href="#home">
            {conversation && page !== 'home' ? 'Back to chat' : 'Back to top'} <ArrowUp size={16} />
          </a>
        </footer>
      </div>
      {!conversation && <AskPavan />}
      {Picker && (
        <Suspense fallback={null}>
          <Picker />
        </Suspense>
      )}
    </>
  )
}

export default App
