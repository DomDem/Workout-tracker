import { f7, Block, Button, Link, List, Navbar, NavRight, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import ExerciseCard from '../components/ExerciseCard'
import Glyph from '../components/Glyph'
import OneArmTag from '../components/OneArmTag'
import SharePreview from '../components/SharePreview'
import ExercisePicker from '../components/ExercisePicker'
import { improvements } from '../db/achievements'
import { db } from '../db/db'
import { itemsFromWorkout } from '../db/templates'
import type { Workout } from '../db/types'
import { addEntry, cancelWorkout, removeEntry, swapEntryExercise } from '../db/workouts'
import { clearDrafts, useDrafts } from '../hooks/useDrafts'
import { usePhotoUrl } from '../hooks/usePhoto'
import { useShareCard } from '../hooks/useShareCard'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { formatDayLabel, formatDuration, formatTimeRange } from '../lib/dates'
import { formatImprovement, formatWeight } from '../lib/format'
import { openPhotoMenu, takePhoto } from '../lib/photoActions'

export default function WorkoutDetailPage({ id }: { id: string }) {
  const data = useLiveQuery(async () => {
    const workout = await db.workouts.get(id)
    const template = workout?.templateId ? await db.templates.get(workout.templateId) : undefined
    const exercises = new Map((await db.exercises.toArray()).map((e) => [e.id, e]))
    const gains = workout ? improvements(workout, await db.workouts.toArray()) : new Map()
    return { workout, template, exercises, gains }
  }, [id])
  const [editing, setEditing] = useState(false)
  const workout = data?.workout
  const photo = usePhotoUrl(id)
  const card = useShareCard(id)
  const [sharing, setSharing] = useState(false)

  function menu(w: Workout) {
    f7.actions
      .create({
        buttons: [
          [
            { text: 'Zdieľať obrázok', onClick: () => setSharing(true) },
            { text: 'Upraviť', onClick: () => setEditing(true) },
            ...(photo ? [] : [{ text: 'Pridať fotku', onClick: () => void takePhoto(w.id) }]),
            {
              text: 'Uložiť ako tréning',
              onClick: () =>
                openTemplateEditor({
                  kind: 'new',
                  name: data?.template?.name,
                  items: itemsFromWorkout(w),
                }),
            },
            {
              text: 'Zmazať tréning',
              color: 'red',
              onClick: () =>
                f7.dialog.confirm(
                  'Tréning sa natrvalo zmaže z histórie.',
                  'Zmazať tréning?',
                  async () => {
                    await cancelWorkout(w.id)
                    clearDrafts(w.id)
                    f7.views.get('#view-history')?.router.back()
                  },
                ),
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  return (
    <Page className="workout-detail">
      <Navbar title={workout ? formatDayLabel(workout.date) : ''} backLink="História">
        {workout && (
          <NavRight className={editing ? 'nav-primary' : undefined}>
            {editing ? (
              <Link onClick={() => setEditing(false)}>
                <strong>Hotovo</strong>
              </Link>
            ) : (
              <Link iconOnly aria-label="Menu" onClick={() => menu(workout)}>
                <Glyph name="more" size={20} />
              </Link>
            )}
          </NavRight>
        )}
      </Navbar>

      {data && !workout && <Block>Tréning neexistuje.</Block>}

      {workout && (
        <>
          {photo && (
            <button
              type="button"
              className="detail-photo"
              aria-label="Fotka tréningu"
              onClick={() => void openPhotoMenu(workout.id)}
            >
              <img src={photo} alt="" />
            </button>
          )}
          <div className="detail-header">
            <div className="detail-title">{data.template?.name ?? 'Tréning'}</div>
            <div className="detail-meta">
              {formatTimeRange(workout.date, workout.finishedAt)} ·{' '}
              {formatDuration(workout.date, workout.finishedAt ?? workout.date)}
            </div>
          </div>
          {editing ? (
            <EditWorkout workout={workout} />
          ) : (
            workout.entries.map((e, i) => (
              <List strong inset className="detail-card" key={i}>
                <li className="detail-card-head">
                  <div>
                    {e.supersetId && <div className="superset-label">Superséria</div>}
                    <div className="exercise-name">
                      {data.exercises.get(e.exerciseId)?.name ?? 'Neznámy cvik'}
                      {data.exercises.get(e.exerciseId)?.unilateral && <OneArmTag />}
                    </div>
                    {e.note && <div className="detail-note">{e.note}</div>}
                  </div>
                  {data.gains.has(e.exerciseId) && (
                    <span className="improved-chip" title="Lepšie ako minule">
                      ▲ {formatImprovement(data.gains.get(e.exerciseId)!)}
                    </span>
                  )}
                </li>
                {e.sets.map((s, n) => (
                  <li key={n} className="detail-set">
                    <span className="set-number">{n + 1}</span>
                    <span className="detail-set-value">
                      {s.weight === 0 ? 'VV' : `${formatWeight(s.weight)} kg`} × {s.reps}
                    </span>
                  </li>
                ))}
              </List>
            ))
          )}
        </>
      )}
      <SharePreview open={sharing} card={card} onClose={() => setSharing(false)} />
    </Page>
  )
}

/** Editing a finished workout reuses the live workout cards (without "Minule"). */
function EditWorkout({ workout }: { workout: Workout }) {
  const [drafts, updateDrafts] = useDrafts(workout.id)
  const [picker, setPicker] = useState<{ mode: 'add' } | { mode: 'swap'; index: number } | null>(
    null,
  )
  const exercises = useLiveQuery(
    async () => new Map((await db.exercises.toArray()).map((e) => [e.id, e])),
    [],
  )

  return (
    <>
      {workout.entries.map((entry, index) => (
        <ExerciseCard
          key={`${index}-${entry.exerciseId}`}
          workoutId={workout.id}
          index={index}
          entry={entry}
          exercise={exercises?.get(entry.exerciseId)}
          last={undefined}
          hideLast
          drafts={drafts[index] ?? []}
          onDraftsChange={(rows) =>
            updateDrafts((d) => {
              d[index] = rows
              return d
            })
          }
          onSwap={() => setPicker({ mode: 'swap', index })}
          onRemove={() => {
            updateDrafts((d) => {
              d.splice(index, 1)
              return d
            })
            void removeEntry(workout.id, index)
          }}
        />
      ))}
      <Block className="training-actions">
        <Button large tonal onClick={() => setPicker({ mode: 'add' })}>
          Pridať cviky
        </Button>
        <p className="editor-hint">Nepotvrdené série (bez ✓) sa neuložia.</p>
      </Block>
      <ExercisePicker
        opened={picker !== null}
        title={picker?.mode === 'swap' ? 'Vymeniť cvik' : 'Pridať cviky'}
        usedIds={new Set(workout.entries.map((e) => e.exerciseId))}
        multiple={picker?.mode !== 'swap'}
        onSelect={async (picked) => {
          const p = picker
          setPicker(null)
          if (!p) return
          if (p.mode === 'swap') await swapEntryExercise(workout.id, p.index, picked[0].id)
          else {
            let at = workout.entries.length
            for (const e of picked) {
              const i = at++
              updateDrafts((d) => {
                d[i] = [{}]
                return d
              })
              await addEntry(workout.id, e.id)
            }
          }
        }}
        onClose={() => setPicker(null)}
      />
    </>
  )
}
