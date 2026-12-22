import { Button, Icon } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'

import PixelArt from '../art/PixelArt'
import { summarize } from '../db/achievements'
import { db } from '../db/db'
import { itemsFromWorkout } from '../db/templates'
import { closeWinner, useWinnerWorkoutId } from '../hooks/useWinner'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { formatSetShort } from '../lib/format'
import { plural } from '../lib/plural'
import ExerciseIcon from './ExerciseIcon'
import Haptic from './Haptic'

const TROPHY = [
  '................',
  '...##########...',
  '.oo##########oo.',
  '.o.##########.o.',
  '.o.##########.o.',
  '..o##########o..',
  '....########....',
  '.....######.....',
  '......####......',
  '.......##.......',
  '.......##.......',
  '.....######.....',
  '....########....',
  '....oooooooo....',
  '................',
  '................',
]

const CONFETTI_COLORS = ['#3d8bfd', '#34c759', '#ffcc00', '#ff9500', '#af52de', '#ff375f']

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

  // Stable pseudo-random confetti per workout.
  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 53) % 900) / 1000,
        duration: 1.8 + ((i * 29) % 100) / 100,
        size: 6 + ((i * 7) % 3) * 3,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    [],
  )

  if (!id || !data) return null
  const { workout, summary, exercises, template } = data

  return (
    <div className="winner" role="dialog" aria-label="Tréning dokončený">
      <div className="winner-confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <span
            key={i}
            style={{
              left: `${c.left}%`,
              width: c.size,
              height: c.size,
              background: c.color,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="winner-content">
        <div className="winner-trophy">
          <PixelArt rows={TROPHY} size={112} />
        </div>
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
            <div className="winner-records-title">
              <Icon f7="rosette" /> Nové rekordy
            </div>
            {summary.records.map((r) => {
              const ex = exercises.get(r.exerciseId)
              return (
                <div className="winner-record" key={r.exerciseId}>
                  <ExerciseIcon exercise={ex} size={28} />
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
            round
            tonal
            onClick={() => {
              closeWinner()
              openTemplateEditor({ kind: 'new', items: itemsFromWorkout(workout) })
            }}
          >
            Uložiť ako tréning
          </Button>
        )}
        <Button large round fill onClick={closeWinner}>
          Hotovo
          <Haptic />
        </Button>
      </div>
    </div>
  )
}
