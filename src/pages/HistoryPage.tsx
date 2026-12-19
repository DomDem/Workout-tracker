import { BlockTitle, Icon, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '../db/db'
import type { Workout } from '../db/types'
import { formatDayLabel, formatDuration, formatMonth } from '../lib/dates'
import { plural } from '../lib/plural'

export default function HistoryPage() {
  const data = useLiveQuery(async () => {
    const [workouts, exercises, templates] = await Promise.all([
      db.workouts.orderBy('date').reverse().toArray(),
      db.exercises.toArray(),
      db.templates.toArray(),
    ])
    return {
      workouts: workouts.filter((w) => w.finishedAt !== null),
      exercises: new Map(exercises.map((e) => [e.id, e.name])),
      templates: new Map(templates.map((t) => [t.id, t.name])),
    }
  }, [])

  const groups: Array<{ month: string; items: Workout[] }> = []
  for (const w of data?.workouts ?? []) {
    const month = formatMonth(w.date)
    if (groups.at(-1)?.month !== month) groups.push({ month, items: [] })
    groups.at(-1)!.items.push(w)
  }

  return (
    <Page>
      <Navbar title="História" large transparent />
      {data && groups.length === 0 && (
        <div className="empty-state">
          <Icon f7="clock" />
          <div className="empty-title">Zatiaľ žiadne tréningy</div>
          <div className="empty-text">Dokončené tréningy sa zobrazia tu.</div>
        </div>
      )}
      {groups.map((g) => (
        <div key={g.month}>
          <BlockTitle>{g.month}</BlockTitle>
          <List strong inset dividers mediaList>
            {g.items.map((w) => {
              const names = w.entries.map((e) => data!.exercises.get(e.exerciseId) ?? '?')
              const sets = w.entries.reduce((n, e) => n + e.sets.length, 0)
              const title = (w.templateId && data!.templates.get(w.templateId)) || 'Tréning'
              return (
                <ListItem
                  key={w.id}
                  link={`/workout/${w.id}/`}
                  title={title}
                  after={formatDayLabel(w.date)}
                  subtitle={`${plural(sets, 'séria', 'série', 'sérií')} · ${formatDuration(w.date, w.finishedAt!)}`}
                  text={names.join(' · ')}
                />
              )
            })}
          </List>
        </div>
      ))}
    </Page>
  )
}
