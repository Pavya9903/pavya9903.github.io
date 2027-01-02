import { useEffect, useId, useState } from 'react'
import { BrainCircuit, Database, MessageSquareText, Network, Pause, Play } from 'lucide-react'
import { portfolio as data } from './portfolio'

const icons = [BrainCircuit, Network, Database, MessageSquareText]

const examples: Record<string, typeof data.architectureDemo> = {
  'document-search': data.architectureDemo,
  'text-to-sql': data.sqlDemo,
  'agentic-ai': data.agentDemo,
  'dtc-analyzer': data.dtcDemo,
}

export function ArchitectureDemo({ workflowId, anchored = false }: { workflowId?: string; anchored?: boolean }) {
  const titleId = useId()
  const { question, steps } = (workflowId && examples[workflowId]) || data.finAssistDemo
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const lastStep = steps.length - 1

  useEffect(() => {
    if (!playing || step >= lastStep) return
    const timer = setTimeout(() => {
      setStep(step + 1)
      if (step + 1 === lastStep) setPlaying(false)
    }, 1600)
    return () => clearTimeout(timer)
  }, [lastStep, playing, step])

  return (
    <section className="architecture-demo" id={anchored ? 'architecture-demo' : undefined} aria-labelledby={titleId}>
      <div className="demo-heading">
        <div>
          <h3 id={titleId}>Run the architecture</h3>
          <p>Walk through the workflow with a fictional example.</p>
        </div>
        <button className="btn" onClick={() => {
          if (!playing && step === lastStep) setStep(0)
          setPlaying(!playing)
        }}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? 'Pause demo' : step === lastStep ? 'Replay demo' : step === 0 ? 'Run demo' : 'Resume demo'}
        </button>
      </div>
      <p className="demo-question"><MessageSquareText size={18} aria-hidden="true" /> {question}</p>
      <ol className="demo-steps" aria-label="Architecture steps">
        {steps.map(({ label }, index) => {
          const Icon = icons[index]
          return (
            <li key={label}>
              <button aria-pressed={index === step} onClick={() => {
                setStep(index)
                setPlaying(false)
              }}>
                <Icon size={18} aria-hidden="true" /> {label}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="demo-result" role="status" aria-live="polite">
        <span key={steps[step].text}>{steps[step].text}</span>
      </p>
    </section>
  )
}
