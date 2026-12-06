import { Icon } from 'framework7-react'

import { PATTERNS } from '../db/patterns'
import type { PatternId } from '../db/types'
import Haptic from './Haptic'

interface Props {
  done: Set<PatternId>
  onPick: (patternId: PatternId) => void
}

/** 3×3 checklist of movement patterns. A pattern is done once a set of it is confirmed. */
export default function PatternChecklist({ done, onPick }: Props) {
  return (
    <div className="pattern-grid" role="list">
      {PATTERNS.map((p) => {
        const isDone = done.has(p.id)
        return (
          <div
            key={p.id}
            role="listitem"
            className={`pattern-chip${isDone ? ' is-done' : ''}`}
            onClick={() => onPick(p.id)}
            aria-label={`${p.name}${isDone ? ' – hotovo' : ''}`}
          >
            <Icon f7={isDone ? 'checkmark_alt_circle_fill' : 'circle'} />
            <span>{p.short}</span>
            <Haptic />
          </div>
        )
      })}
    </div>
  )
}
