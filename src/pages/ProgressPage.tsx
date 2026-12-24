import { Icon, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import { db } from '../db/db'
import { PATTERNS } from '../db/patterns'
import { computeRecords, type ExerciseRecords } from '../db/records'
import type { Exercise, PatternId } from '../db/types'
import { formatDayLabel } from '../lib/dates'
import { formatSetShort } from '../lib/format'
import Glyph from '../components/Glyph'

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/**
 * Progres: the exercises of the last workout on top (what you care about right after
 * training), then every movement pattern as one collapsed row – the whole overview fits on
 * one screen, a tap opens a group. Searching shows every match.
 */
export default function ProgressPage() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<ReadonlySet<PatternId>>(new Set())
  const [lastOpen, setLastOpen] = useState(true)
  const data = useLiveQuery(async () => {
    const [workouts, exercises] = await Promise.all([db.workouts.toArray(), db.exercises.toArray()])
    const last = workouts
      .filter((w) => w.finishedAt !== null)
      .reduce<(typeof workouts)[number] | undefined>(
        (best, w) => (!best || w.date > best.date ? w : best),
        undefined,
      )
    return { records: computeRecords(workouts), exercises, last }
  }, [])

  const q = normalize(query)
  const withRecords = (data?.exercises ?? []).filter(
    (e) => data!.records.has(e.id) && (!q || normalize(e.name).includes(q)),
  )
  const byId = new Map(withRecords.map((e) => [e.id, e]))

  const groups = PATTERNS.map((pattern) => ({
    pattern,
    items: withRecords
      .filter((e) => e.patternId === pattern.id)
      .sort((a, b) => a.name.localeCompare(b.name, 'sk')),
  })).filter((g) => g.items.length > 0)

  const last = data?.last
  const lastItems =
    last && !q
      ? [...new Set(last.entries.filter((e) => e.sets.length > 0).map((e) => e.exerciseId))]
          .map((id) => byId.get(id))
          .filter((e): e is Exercise => !!e)
      : []

  function toggle(id: PatternId) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const rows = (items: Exercise[]) => (
    <List strong inset dividers>
      {items.map((e) => {
        const r = data!.records.get(e.id)!
        return (
          <ListItem key={e.id} link={`/exercise/${e.id}/`} title={e.name}>
            <RecordValue slot="after" record={r} lastId={last?.id} />
          </ListItem>
        )
      })}
    </List>
  )

  return (
    <Page>
      <Navbar title="Progres" large transparent />
      {data && data.records.size === 0 ? (
        <div className="empty-state">
          <Icon f7="chart_bar_alt_fill" />
          <div className="empty-title">Zatiaľ žiadne rekordy</div>
          <div className="empty-text">
            Maximálne hodnoty pri cvikoch sa zobrazia po prvom dokončenom tréningu.
          </div>
        </div>
      ) : (
        <>
          <div className="page-search">
            <Icon f7="search" />
            <input
              type="search"
              placeholder="Hľadať cvik"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {lastItems.length > 0 && (
            <section
              className={`progress-group progress-pattern progress-last${lastOpen ? ' is-open' : ''}`}
            >
              <button
                type="button"
                className="progress-group-title"
                aria-expanded={lastOpen}
                onClick={() => setLastOpen((o) => !o)}
              >
                Posledný tréning
                <span>{formatDayLabel(last!.date)}</span>
                <Glyph name="right" size={16} />
              </button>
              <div className="progress-group-body">
                <div>{rows(lastItems)}</div>
              </div>
            </section>
          )}

          {!q && groups.length > 0 && <div className="progress-all-label">Všetky cviky</div>}
          {groups.map(({ pattern, items }) => {
            const expanded = !!q || open.has(pattern.id)
            return (
              <section
                key={pattern.id}
                className={`progress-group progress-pattern${expanded ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="progress-group-title"
                  aria-expanded={expanded}
                  onClick={() => !q && toggle(pattern.id)}
                >
                  {pattern.name}
                  <span>{items.length}</span>
                  {!q && <Glyph name="right" size={16} />}
                </button>
                <div className="progress-group-body">
                  <div>{rows(items)}</div>
                </div>
              </section>
            )
          })}
        </>
      )}
    </Page>
  )
}

/** The heaviest set; accent with ▲ when the last workout beat the earlier best. */
function RecordValue({
  record,
  lastId,
  slot,
}: {
  record: ExerciseRecords
  lastId?: string
  slot: string
}) {
  const text = formatSetShort(record.maxWeight.weight, record.maxWeight.reps)
  if (lastId && record.maxWeight.workoutId === lastId && record.sessions.length > 1)
    return (
      <span slot={slot} className="progress-record is-new">
        ▲ {text}
      </span>
    )
  return (
    <span slot={slot} className="progress-record">
      {text}
    </span>
  )
}
