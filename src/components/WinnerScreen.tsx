import { Button } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'

import { summarize } from '../db/achievements'
import { db } from '../db/db'
import { itemsFromWorkout } from '../db/templates'
import { closeWinner, useWinnerWorkoutId } from '../hooks/useWinner'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { formatSetShort } from '../lib/format'
import { plural } from '../lib/plural'
import Haptic from './Haptic'

/** Full-screen "well done" after finishing a workout: summary + new personal records. */
export default function WinnerScreen() {
  const id = useWinnerWorkoutId()
  const data = useLiveQuery(async () => {
    if (!id) return undefined
    const [workout, all, exercises] = await Promise.all([
      db.workouts.get(id),
      db.workouts.toArray(),
      db.exercises.toArray(),
    ])
    if (!workout) return undefined
    return {
      workout,
      summary: summarize(workout, all),
      exercises: new Map(exercises.map((e) => [e.id, e])),
      template: workout.templateId ? await db.templates.get(workout.templateId) : undefined,
    }
  }, [id])

  if (!id || !data) return null
  const { workout, summary, exercises, template } = data

  return (
    <div className="winner" role="dialog" aria-label="Tréning dokončený">
      <div className="winner-content">
        <h1 className="winner-title">Dobrá práca!</h1>
        <div className="winner-subtitle">{template?.name ?? 'Tréning'} je dokončený</div>

        <div className="winner-stats">
          <div>
            <strong>{summary.durationMin}</strong>
            <span>min</span>
          </div>
          <div>
            <strong>{summary.exercises}</strong>
            <span>{plural(summary.exercises, 'cvik', 'cviky', 'cvikov').replace(/^\d+ /, '')}</span>
          </div>
          <div>
            <strong>{summary.sets}</strong>
            <span>{plural(summary.sets, 'séria', 'série', 'sérií').replace(/^\d+ /, '')}</span>
          </div>
        </div>

        {summary.records.length > 0 && (
          <div className="winner-records">
            <div className="winner-records-title">Nové rekordy</div>
            {summary.records.map((r) => {
              const ex = exercises.get(r.exerciseId)
              return (
                <div className="winner-record" key={r.exerciseId}>
                  <div>
                    <div className="winner-record-name">{ex?.name}</div>
                    <div className="winner-record-kind">
                      {r.kind === 'weight' && r.set.weight > 0
                        ? 'Najvyššia váha'
                        : 'Najviac opakovaní'}
                    </div>
                  </div>
                  <div className="winner-record-value">
                    {formatSetShort(r.set.weight, r.set.reps)}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="winner-actions">
        {!workout.templateId && (
          <Button
            large
            tonal
            onClick={() => {
              closeWinner()
              openTemplateEditor({ kind: 'new', items: itemsFromWorkout(workout) })
            }}
          >
            Uložiť ako tréning
          </Button>
        )}
        <Button large fill onClick={closeWinner}>
          Hotovo
          <Haptic />
        </Button>
      </div>
    </div>
  )
}
