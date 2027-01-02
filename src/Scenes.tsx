import { useEffect, useState } from 'react'

// Deterministic, decorative illustrations.
function randomSequence(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function Orbit() {
  const random = randomSequence(34)
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox="0 0 1500 700" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 530 }, (_, i) => (
          <circle
            key={i}
            cx={random() * 1500}
            cy={random() * 700}
            r={random() ** 4 * 1.3 + 0.35}
            opacity={random() * 0.76 + 0.1}
          />
        ))}
        {[
          [216, 167],
          [1163, 346],
          [1243, 135],
          [376, 401],
          [1054, 73],
          [566, 96],
          [944, 408],
          [652, 438],
        ].map(([x, y], i) => (
          <path
            key={i}
            d="M0-10Q0 0-10 0Q0 0 0 10Q0 0 10 0Q0 0 0-10"
            transform={'translate(' + x + ' ' + y + ') scale(' + (i % 2 ? 0.9 : 0.6) + ')'}
          />
        ))}
      </svg>
      <div className="meteor meteor-one" />
      <div className="meteor meteor-two" />
    </div>
  )
}

export function Studio() {
  const random = randomSequence(77)
  return (
    <svg className="print" viewBox="0 0 520 540" aria-hidden="true">
      <defs>
        <clipPath id="arch">
          <path d="M0 540V260A260 260 0 0 1 520 260V540Z" />
        </clipPath>
        <filter id="grain">
          <feTurbulence baseFrequency=".6" numOctaves="3" seed="9" stitchTiles="stitch" />
        </filter>
      </defs>
      <g clipPath="url(#arch)">
        <path fill="#e4e3cc" d="M0 0H520V540H0Z" />
        <circle fill="#ed632b" cx="308" cy="207" r="102" />
        {['#99aa85', '#668772', '#285747', '#133e36', '#062c28'].map((fill, i) => {
          const y = (x: number, t: number) =>
            280 +
            i * 58 +
            52 * Math.sin(x / 103 + i * 2.2 + t * 0.32) +
            15 * Math.cos(x / 64 - i * 0.43 + t * 0.16) +
            8 * Math.sin(x / 38 + i * 2 + t * 0.15) +
            t * 138
          const curve = (t: number) =>
            Array.from(
              { length: 107 },
              (_, n) => (n === 0 ? 'M' : 'L') + (n * 5 - 5) + ' ' + y(n * 5 - 5, t).toFixed(1),
            ).join('')
          return (
            <g key={fill}>
              <path d={curve(0) + 'V555H-5Z'} fill={fill} />
              {Array.from({ length: 48 }, (_, n) => (
                <path
                  key={n}
                  d={curve(n / 48)}
                  stroke="#f4e7b8"
                  fill="none"
                  strokeWidth={random() * 0.8 + 0.25}
                  opacity={0.67 - n * 0.01}
                />
              ))}
            </g>
          )
        })}
        {[
          [113, 176],
          [151, 147],
          [163, 191],
          [206, 161],
          [197, 125],
        ].map(([x, y], i) => (
          <path
            key={i}
            d="M-15-3Q-5-5 0 2Q4-7 15-8Q5-5 0 6Q-6-2-15-3"
            transform={'translate(' + x + ' ' + y + ') scale(' + (1 - i * 0.12) + ')'}
            fill="#17342c"
          />
        ))}
        <path
          filter="url(#grain)"
          opacity=".26"
          style={{ mixBlendMode: 'multiply' }}
          d="M0 0H520V540H0Z"
        />
      </g>
    </svg>
  )
}

export function Terminal() {
  const lines = [
    ['Explore RAG projects', 'Knowledge assistants · document search · enterprise AI'],
    ['How does his AI search work?', 'Retrieval · grounding · citations · useful answers'],
    ['Show agentic AI skills', 'LangGraph · tool routing · stateful workflows'],
  ]
  const [line, setLine] = useState(0)
  const [typed, setTyped] = useState(lines[0][0])
  const [showOutput, setShowOutput] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const command = lines[line][0]
    if (typed.length < command.length)
      timer = setTimeout(() => setTyped(command.slice(0, typed.length + 1)), 75)
    else if (!showOutput) timer = setTimeout(() => setShowOutput(true), 320)
    else
      timer = setTimeout(() => {
        const next = (line + 1) % lines.length
        setLine(next)
        setTyped(lines[next][0])
        setShowOutput(false)
      }, 1500)
    return () => clearTimeout(timer)
  }, [line, typed, showOutput])
  return (
    <div className="terminal-art floating-agent" aria-label="Pavan AI assistant preview">
      <div className="agent-particles" />
      <div className="agent-avatar" aria-hidden="true"><span>✦</span></div>
      <div className="terminal-window agent-window">
        <div className="terminal-bar agent-bar">
          <span className="agent-status" />
          <span>Conversation portfolio · Pavan AI</span>
          <small>online</small>
        </div>
        <div className="terminal-body agent-body">
          <p className="agent-greeting">Pavan AI Agent <span>👋</span></p>
          <p className="agent-subtitle">Grounded answers from Pavan’s portfolio.</p>
          <div className="agent-actions" aria-hidden="true"><span>Explore projects</span><span>RAG architecture</span><span>Contact Pavan</span></div>
          <div className="agent-message agent-question"><b>{typed}</b><span className="cursor" /></div>
          {showOutput && <div className="agent-message agent-answer"><em>{lines[line][1]}</em></div>}
          <div className="agent-input">Send a message <strong>↗</strong></div>
        </div>
      </div>
    </div>
  )
}
