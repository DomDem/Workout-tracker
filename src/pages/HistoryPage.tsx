import { BlockTitle, Icon, Link, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import MonthCalendar from '../components/MonthCalendar'
import PhotoThumb from '../components/PhotoThumb'

import { improvements } from '../db/achievements'
import { db } from '../db/db'
import type { Workout } from '../db/types'
import { dayKey, formatDayLabel, formatDuration, formatMonth } from '../lib/dates'
import { plural } from '../lib/plural'

export default function HistoryPage() {
  const data = useLiveQuery(async () => {
    const [workouts, exercises, templates, photos] = await Promise.all([
      db.workouts.orderBy('date').reverse().toArray(),
      db.exercises.toArray(),
      db.templates.toArray(),
      db.photos.toCollection().primaryKeys(),
    ])
    const finished = workouts.filter((w) => w.finishedAt !== null)
    return {
      workouts: finished,
      improved: new Map(finished.map((w) => [w.id, improvements(w, finished).size])),
      exercises: new Map(exercises.map((e) => [e.id, e.name])),
      templates: new Map(templates.map((t) => [t.id, t.name])),
      photos: new Set(photos),
    }
  }, [])

  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const days = new Map<string, number>()
  for (const w of data?.workouts ?? [])
    days.set(dayKey(w.date), (days.get(dayKey(w.date)) ?? 0) + 1)
  const visible = (data?.workouts ?? []).filter(
    (w) => !selectedDay || dayKey(w.date) === selectedDay,
  )

  const groups: Array<{ month: string; items: Workout[] }> = []
  for (const w of visible) {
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
      {data && data.workouts.length > 0 && (
        <MonthCalendar days={days} selected={selectedDay} onSelect={setSelectedDay} />
      )}
      {selectedDay && (
        <div className="calendar-filter">
          <span>{formatDayLabel(selectedDay + 'T12:00:00')}</span>
          <Link onClick={() => setSelectedDay(null)}>Zobraziť všetky</Link>
        </div>
      )}
      {groups.map((g) => (
        <div key={g.month}>
          {!selectedDay && <BlockTitle>{g.month}</BlockTitle>}
          <List strong inset dividers mediaList>
            {g.items.map((w) => {
              const names = w.entries.map((e) => data!.exercises.get(e.exerciseId) ?? '?')
              const sets = w.entries.reduce((n, e) => n + e.sets.length, 0)
              const title = (w.templateId && data!.templates.get(w.templateId)) || 'Tréning'
              const improved = data!.improved.get(w.id) ?? 0
              return (
                <ListItem
                  key={w.id}
                  link={`/workout/${w.id}/`}
                  title={title}
                  after={formatDayLabel(w.date)}
                  text={names.join(' · ')}
                >
                  <span slot="subtitle">
                    {plural(sets, 'séria', 'série', 'sérií')} ·{' '}
                    {formatDuration(w.date, w.finishedAt!)}
                    {improved > 0 && (
                      <span className="improved">
                        {' '}
                        · ▲ {plural(improved, 'zlepšenie', 'zlepšenia', 'zlepšení')}
                      </span>
                    )}
                  </span>
                  {data!.photos.has(w.id) && <PhotoThumb slot="media" workoutId={w.id} />}
                </ListItem>
              )
            })}
          </List>
        </div>
      ))}
    </Page>
  )
}
