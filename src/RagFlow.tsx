import { useEffect, useRef, useState } from 'react'
import {
  BrainCircuit,
  Database,
  MessageCircleQuestion,
  Pause,
  Play,
  ScanLine,
  Sparkles,
} from 'lucide-react'
import { portfolio } from './portfolio'

const { steps, title } = portfolio.ragDemo
const icons = [MessageCircleQuestion, ScanLine, Database, BrainCircuit, Sparkles]
const duration = 4000

export function RagFlow() {
  const flow = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [inView, setInView] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const playing = !paused && inView && !hidden

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(flow.current!)
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const onMotionChange = () => setPaused(motion.matches)
    motion.addEventListener('change', onMotionChange)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      motion.removeEventListener('change', onMotionChange)
    }
  }, [])

  // Keep the current stage when the hero leaves the viewport or playback is paused.
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setStep((previous) => (previous + 1) % steps.length), duration)
    return () => clearTimeout(timer)
  }, [playing, step])

  return (
    <section className="rag" ref={flow} aria-label={title} data-running={playing} data-paused={paused}>
      <div className="rag-arc">
        <svg aria-hidden="true" className="horizon" viewBox="0 0 1000 100" preserveAspectRatio="none">
          <defs>
            <path id="curve" d="M0 100 Q500 -100 1000 100" pathLength="1000" />
            <linearGradient id="rainbow">
              <stop stopColor="var(--halo)" />
              <stop offset=".32" stopColor="var(--shine)" />
              <stop offset=".5" stopColor="var(--ink)" />
              <stop offset=".68" stopColor="var(--shine)" />
              <stop offset="1" stopColor="var(--halo)" />
            </linearGradient>
          </defs>
          <path d="M0 100 Q500 -100 1000 100 V300 H0Z" fill="var(--bg)" />
          <g fill="none" stroke="url(#rainbow)">
            <use href="#curve" className="glow" />
            <use href="#curve" className="rim" />
            <use href="#curve" opacity=".35" transform="translate(0 9)" />
            <use href="#curve" opacity=".13" transform="translate(0 17)" />
            <use href="#curve" className="signals" />
          </g>
        </svg>
        {steps.map(({ label, text }, index) => {
          const Icon = icons[index]
          return (
            <button
              key={label}
              className="rag-stage"
              aria-label={label}
              aria-pressed={index === step}
              aria-describedby={'explain-' + index}
              onClick={() => {
                setStep(index)
                setPaused(true)
              }}
            >
              <span className="rag-orb">
                <Icon aria-hidden="true" />
              </span>
              {label}
              <span id={'explain-' + index} className="sr-only">
                {text}
              </span>
            </button>
          )
        })}
      </div>
      <div className="rag-caption">
        <button
          className="rag-control"
          aria-label={(paused ? 'Play' : 'Pause') + ' RAG animation'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
        </button>
        <div>
          <p className="rag-title">
            {title} <span aria-hidden="true">/</span> 0{step + 1} <span aria-hidden="true">·</span>{' '}
            {steps[step].label}
          </p>
          {/* Overlap the captions so the largest one determines layout at any text size. */}
          <div className="rag-captions">
            {steps.map(({ text, label }, i) => (
              <p key={label} className={i === step ? 'rag-message' : ''} aria-hidden={i !== step}>
                {text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
