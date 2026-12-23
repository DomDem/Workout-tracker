import { Sheet } from 'framework7-react'

import Glyph from './Glyph'

export interface OverviewItem {
  /** Exercise names on the page (two for a superset). */
  names: string[]
  /** Confirmed sets / all sets (confirmed + unconfirmed) on the page. */
  done: number
  planned: number
  /** Every exercise on the page has its sets confirmed. */
  finished: boolean
}

/** Tap on the progress bar: all exercises of the workout, done ones ticked off. */
export default function WorkoutOverview(props: {
  opened: boolean
  items: OverviewItem[]
  current: number
  onPick: (page: number) => void
  onClose: () => void
}) {
  const { opened, items, current, onPick, onClose } = props
  const finished = items.filter((i) => i.finished).length

  return (
    <Sheet
      className="overview-sheet"
      opened={opened}
      onSheetClosed={onClose}
      swipeToClose
      backdrop
      style={{ height: 'auto' }}
    >
      <div className="overview">
        <div className="sheet-grabber" />
        <div className="overview-head">
          <span className="overview-title">Cviky</span>
          <span className="overview-count">
            <strong>{finished}</strong>/{items.length} hotové
          </span>
        </div>
        <ol className="overview-list">
          {items.map((item, p) => {
            const state = item.finished ? 'is-finished' : item.done > 0 ? 'is-started' : 'is-todo'
            return (
              <li key={p}>
                <button
                  type="button"
                  className={`overview-row ${state}${p === current ? ' is-current' : ''}`}
                  aria-current={p === current ? 'step' : undefined}
                  onClick={() => onPick(p)}
                >
                  <span className="overview-mark" aria-hidden>
                    {item.finished ? <Glyph name="check" size={16} /> : p + 1}
                  </span>
                  <span className="overview-names">
                    {item.names.map((n, i) => (
                      <span key={i}>{n}</span>
                    ))}
                  </span>
                  <span className="overview-sets">
                    {item.done}/{item.planned}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </Sheet>
  )
}
