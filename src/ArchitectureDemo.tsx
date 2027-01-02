import { useEffect, useId, useState } from 'react'
import { BrainCircuit, Database, MessageSquareText, Network, Pause, Play } from 'lucide-react'
import { portfolio as data, type Project } from './portfolio'

const icons = [BrainCircuit, Network, Database, MessageSquareText]

export function ArchitectureDemo({ project }: { project?: Project }) {
  const titleId = useId()
  const [selectedProject, setSelectedProject] = useState(data.projects[0].id)
  const projectId = project?.id ?? selectedProject
  const { question, steps } = projectId === 'enterprise-text-to-sql' ? data.sqlDemo
    : projectId === 'agentic-ai-langgraph' ? data.agentDemo
    : projectId === 'finassist' ? data.finAssistDemo : data.architectureDemo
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
    <section className="architecture-demo" id={project ? undefined : 'architecture-demo'} aria-labelledby={titleId}>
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
      {!project && (
        <div className="demo-switch" role="group" aria-label="Select a project demo">
          {data.projects.map(({ id, title }) => (
            <button key={id} aria-pressed={selectedProject === id} onClick={() => {
              if (selectedProject === id) return
              setPlaying(false)
              setStep(0)
              setSelectedProject(id)
            }}>{title}</button>
          ))}
        </div>
      )}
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
