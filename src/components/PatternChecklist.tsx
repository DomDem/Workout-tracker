import { Icon } from 'framework7-react'

import { PATTERNS } from '../db/patterns'
import type { PatternId } from '../db/types'
import Haptic from './Haptic'
import PatternIcon from './PatternIcon'

interface Props {
  done: Set<PatternId>
  onPick: (patternId: PatternId) => void
}

/** 3×3 grid of movement patterns with pixel-art pictograms. Tap = pick an exercise of it. */
export default function PatternChecklist({ done, onPick }: Props) {
  return (
    <div className="pattern-grid" role="list">
      {PATTERNS.map((p) => {
        const isDone = done.has(p.id)
        return (
          <div
            key={p.id}
            role="listitem"
            className={`pattern-tile${isDone ? ' is-done' : ''}`}
            onClick={() => onPick(p.id)}
            aria-label={`${p.name}${isDone ? ' – pokrytý' : ''}`}
          >
            <PatternIcon id={p.id} />
            <span className="pattern-name">{p.name}</span>
            {isDone && <Icon f7="checkmark_alt_circle_fill" className="pattern-check" />}
            <Haptic />
          </div>
        )
      })}
    </div>
  )
}
