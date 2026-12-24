import { useEffect, useState } from 'react'

import { formatStopwatch } from '../hooks/useRest'

/**
 * "Pauza 1:42" – time since the last confirmed set, ticking every second.
 * Without a start (no set confirmed yet) it only keeps its place, invisible.
 */
export default function RestStopwatch({
  start,
  compact,
}: {
  start: number | undefined
  compact?: boolean
}) {
  if (start === undefined)
    return (
      <div className={`rest is-idle${compact ? ' is-compact' : ''}`} aria-hidden="true">
        <span className="rest-label">Pauza</span>
        <span className="rest-time">0:00</span>
      </div>
    )
  return <Ticking start={start} compact={compact} />
}

function Ticking({ start, compact }: { start: number; compact?: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    // Tick on the second boundary of the stopwatch, so the digits change evenly.
    let timer = 0
    const tick = () => {
      const t = Date.now()
      setNow(t)
      timer = window.setTimeout(tick, 1000 - ((t - start) % 1000) + 5)
    }
    tick()
    return () => clearTimeout(timer)
  }, [start])

  return (
    <div
      className={`rest${compact ? ' is-compact' : ''}`}
      key={start}
      role="timer"
      aria-label="Pauza od poslednej série"
    >
      <span className="rest-label">Pauza</span>
      <span className="rest-time">{formatStopwatch(now - start)}</span>
    </div>
  )
}
