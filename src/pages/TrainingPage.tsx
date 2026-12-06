import { f7, Block, Button, Link, Navbar, NavRight, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'

import ExerciseCard from '../components/ExerciseCard'
import ExercisePicker from '../components/ExercisePicker'
import Haptic from '../components/Haptic'
import PatternChecklist from '../components/PatternChecklist'
import { db } from '../db/db'
import { patternById } from '../db/patterns'
import type { Exercise, PatternId, Workout } from '../db/types'
import {
  addEntry,
  cancelWorkout,
  finishWorkout,
  getActiveWorkout,
  lastPerformance,
  removeEntry,
  startWorkout,
  swapEntryExercise,
  type LastPerformance,
} from '../db/workouts'
import { clearDrafts, useDrafts, type DraftRow } from '../hooks/useDrafts'
import { escapeHtml, openExerciseMenu } from '../lib/dialogs'
import { vibrate } from '../lib/haptics'
import { plural } from '../lib/plural'

type PickerState = { mode: 'add'; patternId?: PatternId } | { mode: 'swap'; index: number } | null

export default function TrainingPage() {
  // Wrapped so "loading" (undefined) differs from "no active workout" (null).
  const active = useLiveQuery(async () => ({ workout: (await getActiveWorkout()) ?? null }), [])
  const workout = active?.workout

  return (
    <Page className="training-page">
      <Navbar title="Tréning" large transparent>
        <NavRight>
          {workout ? (
            <Link onClick={() => confirmFinish(workout)}>Dokončiť</Link>
          ) : (
            <Link href="/settings/" iconF7="gear_alt" iconOnly aria-label="Nastavenia" />
          )}
        </NavRight>
      </Navbar>

      {active && !workout && (
        <Block>
          <Button
            large
            fill
            round
            className="start-button"
            onClick={() => {
              vibrate()
              void startWorkout()
            }}
          >
            Začať tréning
            <Haptic />
          </Button>
        </Block>
      )}

      {workout && <ActiveWorkout workout={workout} />}
    </Page>
  )
}

function ActiveWorkout({ workout }: { workout: Workout }) {
  const [drafts, updateDrafts] = useDrafts(workout.id)
  const [picker, setPicker] = useState<PickerState>(null)
  // Keep the last picker config while the sheet animates closed.
  const [pickerConfig, setPickerConfig] = useState<Exclude<PickerState, null>>({ mode: 'add' })

  const exercises = useLiveQuery(
    async () => new Map((await db.exercises.toArray()).map((e) => [e.id, e])),
    [],
  )
  const exerciseIds = workout.entries.map((e) => e.exerciseId)
  const idsKey = [...new Set(exerciseIds)].join(',')
  const lasts = useLiveQuery(async () => {
    const map = new Map<string, LastPerformance | undefined>()
    for (const id of new Set(idsKey.split(',').filter(Boolean)))
      map.set(id, await lastPerformance(id))
    return map
  }, [idsKey])

  const donePatterns = useMemo(() => {
    const done = new Set<PatternId>()
    for (const e of workout.entries) {
      const ex = exercises?.get(e.exerciseId)
      if (ex && e.sets.length > 0) done.add(ex.patternId)
    }
    return done
  }, [workout.entries, exercises])

  function openPicker(state: Exclude<PickerState, null>) {
    setPickerConfig(state)
    setPicker(state)
  }

  async function handleSelect(exercise: Exercise) {
    const config = picker
    setPicker(null)
    if (!config) return
    const last = await lastPerformance(exercise.id)
    const initialRows: DraftRow[] = Array.from(
      { length: Math.max(1, last?.sets.length ?? 0) },
      () => ({}),
    )
    if (config.mode === 'add') {
      updateDrafts((d) => {
        d[workout.entries.length] = initialRows
        return d
      })
      await addEntry(workout.id, exercise.id)
    } else {
      const entry = workout.entries[config.index]
      // Unconfirmed rows were pre-filled for the old exercise – re-fill for the new one.
      if (entry.sets.length === 0) {
        updateDrafts((d) => {
          d[config.index] = initialRows
          return d
        })
      }
      await swapEntryExercise(workout.id, config.index, exercise.id)
    }
  }

  async function handleRemove(index: number) {
    updateDrafts((d) => {
      d.splice(index, 1)
      return d
    })
    await removeEntry(workout.id, index)
  }

  const pickerTitle =
    pickerConfig.mode === 'swap'
      ? 'Vymeniť cvik'
      : pickerConfig.patternId
        ? patternById(pickerConfig.patternId).name
        : 'Pridať cvik'

  return (
    <>
      <PatternChecklist
        done={donePatterns}
        onPick={(patternId) => openPicker({ mode: 'add', patternId })}
      />

      {workout.entries.map((entry, index) => (
        <ExerciseCard
          key={`${index}-${entry.exerciseId}`}
          workoutId={workout.id}
          index={index}
          entry={entry}
          exercise={exercises?.get(entry.exerciseId)}
          last={lasts?.get(entry.exerciseId)}
          drafts={drafts[index] ?? []}
          onDraftsChange={(rows) =>
            updateDrafts((d) => {
              d[index] = rows
              return d
            })
          }
          onMenu={() =>
            openExerciseMenu(
              exercises?.get(entry.exerciseId)?.name ?? 'Cvik',
              () => openPicker({ mode: 'swap', index }),
              () => void handleRemove(index),
            )
          }
        />
      ))}

      <Block className="training-actions">
        <Button large tonal round onClick={() => openPicker({ mode: 'add' })}>
          + Cvik
          <Haptic />
        </Button>
        <Button color="red" onClick={() => confirmCancel(workout)}>
          Zrušiť tréning
        </Button>
      </Block>

      <ExercisePicker
        opened={picker !== null}
        title={pickerTitle}
        patternId={pickerConfig.mode === 'add' ? pickerConfig.patternId : undefined}
        usedIds={new Set(exerciseIds)}
        onSelect={(e) => void handleSelect(e)}
        onClose={() => setPicker(null)}
      />
    </>
  )
}

function countDrafts(workoutId: string): number {
  try {
    const raw = localStorage.getItem(`workout-tracker:drafts:${workoutId}`)
    const drafts = raw ? (JSON.parse(raw) as unknown[][]) : []
    return drafts.reduce((n, rows) => n + (rows?.length ?? 0), 0)
  } catch {
    return 0
  }
}

function confirmFinish(workout: Workout) {
  const confirmedSets = workout.entries.reduce((n, e) => n + e.sets.length, 0)
  if (confirmedSets === 0) {
    f7.dialog.alert(
      'Tréning nemá žiadnu potvrdenú sériu. Potvrď série ťuknutím na ✓, alebo tréning zruš.',
      'Nie je čo uložiť',
    )
    return
  }
  const pending = countDrafts(workout.id)
  const note =
    pending > 0
      ? ` ${plural(pending, 'nepotvrdená séria sa', 'nepotvrdené série sa', 'nepotvrdených sérií sa')} neuloží.`
      : ''
  f7.actions
    .create({
      buttons: [
        [
          { text: escapeHtml(`Dokončiť tréning?${note}`), label: true },
          {
            text: 'Dokončiť',
            strong: true,
            onClick: async () => {
              vibrate(20)
              await finishWorkout(workout.id)
              clearDrafts(workout.id)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu' }],
      ],
    })
    .open()
}

function confirmCancel(workout: Workout) {
  f7.actions
    .create({
      buttons: [
        [
          { text: 'Zrušiť tréning? Všetky jeho série sa zahodia.', label: true },
          {
            text: 'Zrušiť tréning',
            color: 'red',
            onClick: async () => {
              await cancelWorkout(workout.id)
              clearDrafts(workout.id)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu', strong: true }],
      ],
    })
    .open()
}
