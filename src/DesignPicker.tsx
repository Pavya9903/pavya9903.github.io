import { useState } from 'react'
import { ChevronDown, Palette } from 'lucide-react'
import { design, designs } from './design'
import './picker.css'

export default function DesignPicker() {
  const [open, setOpen] = useState(true)
  return (
    <aside className="design-picker" aria-label="Design preview">
      {open &&
        designs.map((name) => (
          <a
            href={'?design=' + name}
            key={name}
            aria-current={design === name ? 'page' : undefined}
            onClick={(event) => {
              event.currentTarget.hash = location.hash
            }}
          >
            <i />
            {name}
          </a>
        ))}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Hide designs' : 'Show designs'}
        aria-expanded={open}
      >
        {open ? (
          <ChevronDown size={18} />
        ) : (
          <>
            <Palette size={16} /> Designs
          </>
        )}
      </button>
    </aside>
  )
}
