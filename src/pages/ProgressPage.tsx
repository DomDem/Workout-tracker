import { BlockTitle, Icon, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import ExerciseIcon from '../components/ExerciseIcon'
import { db } from '../db/db'
import { PATTERNS } from '../db/patterns'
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
  const data = useLiveQuery(async () => {
    const [workouts, exercises] = await Promise.all([db.workouts.toArray(), db.exercises.toArray()])
    return { records: computeRecords(workouts), exercises }
  }, [])

  const q = normalize(query)
  const withRecords = (data?.exercises ?? []).filter(
    (e) => data!.records.has(e.id) && (!q || normalize(e.name).includes(q)),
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
          {PATTERNS.map((p) => {
            const items = withRecords
              .filter((e) => e.patternId === p.id)
              .sort((a, b) => a.name.localeCompare(b.name, 'sk'))
            if (items.length === 0) return null
            return (
              <div key={p.id}>
                <BlockTitle>{p.name}</BlockTitle>
                <List strong inset dividers>
                  {items.map((e) => {
                    const r = data!.records.get(e.id)!
                    return (
                      <ListItem
                        key={e.id}
                        link={`/exercise/${e.id}/`}
                        title={e.name}
                        after={formatSetShort(r.maxWeight.weight, r.maxWeight.reps)}
                      >
                        <ExerciseIcon exercise={e} size={32} slot="media" />
                      </ListItem>
                    )
                  })}
                </List>
              </div>
            )
          })}
        </>
      )}
    </Page>
  )
}
