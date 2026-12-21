import { Block, BlockTitle, List, ListItem, Navbar, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'

import ExerciseIcon from '../components/ExerciseIcon'
import { db } from '../db/db'
import { patternById } from '../db/patterns'
import { computeRecords } from '../db/records'
import { formatDayLabel } from '../lib/dates'
import { formatSetShort, formatSets } from '../lib/format'

export default function ExerciseProgressPage({ id }: { id: string }) {
  const data = useLiveQuery(async () => {
    const exercise = await db.exercises.get(id)
    const workouts = await db.workouts
      .filter((w) => w.entries.some((e) => e.exerciseId === id))
      .toArray()
    return { exercise, records: computeRecords(workouts).get(id) }
  }, [id])

  const ex = data?.exercise
  const r = data?.records

  return (
    <Page>
      <Navbar title={ex?.name ?? ''} backLink="Progres" />
      {ex && (
        <div className="detail-header detail-header-icon">
          <ExerciseIcon exercise={ex} size={64} />
          <div>
            <div className="detail-title">{ex.name}</div>
            <div className="detail-meta">{patternById(ex.patternId).name}</div>
          </div>
        </div>
      )}
      {data && !r && <Block>Cvik ešte nemá dokončenú sériu.</Block>}
      {r && (
        <>
          <div className="record-grid">
            <div className="record-tile">
              <div className="record-label">Najvyššia váha</div>
              <div className="record-value">
                {formatSetShort(r.maxWeight.weight, r.maxWeight.reps)}
              </div>
              <div className="record-date">{formatDayLabel(r.maxWeight.date)}</div>
            </div>
            <div className="record-tile">
              <div className="record-label">Najviac opakovaní</div>
              <div className="record-value">{formatSetShort(r.maxReps.weight, r.maxReps.reps)}</div>
              <div className="record-date">{formatDayLabel(r.maxReps.date)}</div>
            </div>
          </div>

          <BlockTitle>História cviku</BlockTitle>
          <List strong inset dividers>
            {r.sessions.map((s) => (
              <ListItem
                key={s.workoutId}
                title={formatDayLabel(s.date)}
                footer={formatSets(s.sets)}
              />
            ))}
          </List>
        </>
      )}
    </Page>
  )
}
