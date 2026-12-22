import { Icon } from 'framework7-react'
import { useState } from 'react'

import { dayKey, formatMonth } from '../lib/dates'

const WEEKDAYS = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne']

interface Props {
  /** Day keys with a finished workout → number of workouts. */
  days: Map<string, number>
  selected: string | null
  onSelect: (day: string | null) => void
}

/** Month calendar with a dot under every day with a workout. Monday first. */
export default function MonthCalendar({ days, selected, onSelect }: Props) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [today] = useState(() => dayKey(new Date()))
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: Array<Date | null> = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1),
    ),
  ]
  const monthCount = cells.reduce((n, d) => n + (d ? (days.get(dayKey(d)) ?? 0) : 0), 0)
  const isCurrentMonth = dayKey(month).slice(0, 7) === today.slice(0, 7)

  const shift = (delta: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button
          type="button"
          className="calendar-nav"
          onClick={() => shift(-1)}
          aria-label="Predošlý mesiac"
        >
          <Icon f7="chevron_left" />
        </button>
        <div className="calendar-title">
          {formatMonth(month.toISOString())}
          <span>
            {monthCount > 0
              ? `${monthCount} ${monthCount === 1 ? 'tréning' : monthCount < 5 ? 'tréningy' : 'tréningov'}`
              : ''}
          </span>
        </div>
        <button
          type="button"
          className="calendar-nav"
          onClick={() => shift(1)}
          disabled={isCurrentMonth}
          aria-label="Ďalší mesiac"
        >
          <Icon f7="chevron_right" />
        </button>
      </div>
      <div className="calendar-grid" role="grid">
        {WEEKDAYS.map((d) => (
          <div key={d} className="calendar-weekday">
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />
          const key = dayKey(d)
          const count = days.get(key) ?? 0
          const cls = [
            'calendar-day',
            count > 0 ? 'has-workout' : '',
            key === today ? 'is-today' : '',
            key === selected ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button
              key={key}
              type="button"
              className={cls}
              disabled={count === 0}
              aria-pressed={key === selected}
              aria-label={`${d.getDate()}. ${d.getMonth() + 1}.${count ? `, ${count} tréning` : ''}`}
              onClick={() => onSelect(key === selected ? null : key)}
            >
              <span>{d.getDate()}</span>
              {count > 0 && <i />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
