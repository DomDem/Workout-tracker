import { PATTERNS } from '../db/patterns'
import type { PatternId } from '../db/types'
import Glyph from './Glyph'
import Haptic from './Haptic'

interface Props {
  done: Set<PatternId>
  onPick: (patternId: PatternId) => void
}

/** 3×3 grid of movement patterns (names only). Tap = pick an exercise of it. */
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
            <span className="pattern-number">
              {String(p.id).padStart(2, '0')}
              {isDone && <Glyph name="check" size={14} />}
            </span>
            <span className="pattern-name">{p.name}</span>
            <Haptic />
          </div>
        )
      })}
    </div>
  )
}
