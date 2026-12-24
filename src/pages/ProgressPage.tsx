import { Icon, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import { db } from '../db/db'
import { PATTERNS } from '../db/patterns'
import type { PatternId } from '../db/types'
import { computeRecords } from '../db/records'
import { formatSetShort } from '../lib/format'

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

export default function ProgressPage() {
  const [query, setQuery] = useState('')
  // One movement pattern at a time keeps a long list short; null = all of them.
  const [only, setOnly] = useState<PatternId | null>(null)
  const data = useLiveQuery(async () => {
    const [workouts, exercises] = await Promise.all([db.workouts.toArray(), db.exercises.toArray()])
    return { records: computeRecords(workouts), exercises }
  }, [])

  const q = normalize(query)
  const withRecords = (data?.exercises ?? []).filter(
    (e) => data!.records.has(e.id) && (!q || normalize(e.name).includes(q)),
  )

  const groups = PATTERNS.map((pattern) => ({
    pattern,
    items: withRecords
      .filter((e) => e.patternId === pattern.id)
      .sort((a, b) => a.name.localeCompare(b.name, 'sk')),
  })).filter((g) => g.items.length > 0)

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
          <div className="pattern-chips" role="radiogroup" aria-label="Pohybový vzor">
            <button
              type="button"
              role="radio"
              aria-checked={only === null}
              className={only === null ? 'is-active' : undefined}
              onClick={() => setOnly(null)}
            >
              Všetko <span>{withRecords.length}</span>
            </button>
            {groups.map(({ pattern, items }) => (
              <button
                key={pattern.id}
                type="button"
                role="radio"
                aria-checked={only === pattern.id}
                className={only === pattern.id ? 'is-active' : undefined}
                onClick={() => setOnly(only === pattern.id ? null : pattern.id)}
              >
                {pattern.name} <span>{items.length}</span>
              </button>
            ))}
          </div>
          {groups
            .filter(({ pattern }) => only === null || pattern.id === only)
            .map(({ pattern, items }) => (
              <section key={pattern.id} className="progress-group">
                <h2 className="progress-group-title">
                  {pattern.name}
                  <span>{items.length}</span>
                </h2>
                <List strong inset dividers>
                  {items.map((e) => {
                    const r = data!.records.get(e.id)!
                    return (
                      <ListItem
                        key={e.id}
                        link={`/exercise/${e.id}/`}
                        title={e.name}
                        after={formatSetShort(r.maxWeight.weight, r.maxWeight.reps)}
                      />
                    )
                  })}
                </List>
              </section>
            ))}
        </>
      )}
    </Page>
  )
}
