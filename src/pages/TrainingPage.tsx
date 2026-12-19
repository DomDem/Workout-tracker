import {
  f7,
  Block,
  BlockTitle,
  Button,
  Icon,
  Link,
  List,
  Navbar,
  NavLeft,
  NavRight,
  Page,
} from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'

import ExerciseCard from '../components/ExerciseCard'
import ExercisePicker from '../components/ExercisePicker'
import Haptic from '../components/Haptic'
import PatternChecklist from '../components/PatternChecklist'
import { db } from '../db/db'
import { patternById } from '../db/patterns'
import {
  deleteTemplate,
  duplicateTemplate,
  itemsFromWorkout,
  startFromTemplate,
  templatesByRecentUse,
} from '../db/templates'
import type { Exercise, PatternId, Template, Workout } from '../db/types'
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
import { clearDrafts, saveDrafts, useDrafts, type DraftRow } from '../hooks/useDrafts'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { escapeHtml, openExerciseMenu } from '../lib/dialogs'
import { vibrate } from '../lib/haptics'
import { plural } from '../lib/plural'

type PickerState = { mode: 'add'; patternId?: PatternId } | { mode: 'swap'; index: number } | null

export default function TrainingPage() {
  // Wrapped so "loading" (undefined) differs from "no active workout" (null).
  const active = useLiveQuery(async () => ({ workout: (await getActiveWorkout()) ?? null }), [])
  const workout = active?.workout
  const activeTemplate = useLiveQuery(
    async () => (workout?.templateId ? db.templates.get(workout.templateId) : undefined),
    [workout?.templateId],
  )

  return (
    <Page className="training-page">
      <Navbar title={workout ? (activeTemplate?.name ?? 'Tréning') : 'Tréning'} large transparent>
        {!workout && (
          <NavLeft>
            <Link href="/settings/" iconF7="gear_alt" iconOnly aria-label="Nastavenia" />
          </NavLeft>
        )}
        <NavRight>
          {workout ? (
            <Link onClick={() => confirmFinish(workout)}>
              <strong>Dokončiť</strong>
            </Link>
          ) : (
            <Link
              iconF7="plus"
              iconOnly
              aria-label="Nový tréning"
              onClick={() => openTemplateEditor({ kind: 'new' })}
            />
          )}
        </NavRight>
      </Navbar>

      {active && !workout && <Templates />}
      {workout && <ActiveWorkout workout={workout} />}
    </Page>
  )
}

// --- No workout running: saved workouts, one tap to start ------------------------------

function Templates() {
  const templates = useLiveQuery(() => templatesByRecentUse(), [])
  const exercises = useLiveQuery(
    async () => new Map((await db.exercises.toArray()).map((e) => [e.id, e])),
    [],
  )
  if (!templates) return null

  async function start(t: Template) {
    vibrate(20)
    const { workout, drafts } = await startFromTemplate(t)
    saveDrafts(workout.id, drafts)
  }

  function menu(t: Template) {
    f7.actions
      .create({
        buttons: [
          [
            { text: escapeHtml(t.name), label: true },
            { text: 'Upraviť', onClick: () => openTemplateEditor({ kind: 'edit', template: t }) },
            { text: 'Duplikovať', onClick: () => void duplicateTemplate(t.id) },
            {
              text: 'Zmazať',
              color: 'red',
              onClick: () =>
                f7.dialog.confirm(
                  `Uložený tréning „${escapeHtml(t.name)}“ sa zmaže. História zostane.`,
                  'Zmazať tréning?',
                  () => void deleteTemplate(t.id),
                ),
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  return (
    <>
      {templates.length === 0 ? (
        <div className="empty-state">
          <Icon f7="list_bullet_below_rectangle" />
          <div className="empty-title">Zatiaľ žiadne uložené tréningy</div>
          <div className="empty-text">
            Poskladaj si tréning z cvikov, sérií a opakovaní. Potom ho spustíš jedným ťuknutím.
          </div>
          <Button large fill round onClick={() => openTemplateEditor({ kind: 'new' })}>
            <Icon f7="plus" /> Vytvoriť tréning
            <Haptic />
          </Button>
        </div>
      ) : (
        <>
          <BlockTitle>Moje tréningy</BlockTitle>
          {templates.map((t) => {
            const names = t.items.map((i) => exercises?.get(i.exerciseId)?.name ?? '?')
            const sets = t.items.reduce((n, i) => n + i.sets.length, 0)
            return (
              <List strong inset className="template-card" key={t.id}>
                <li>
                  <div className="template-card-head">
                    <div className="template-card-name">{t.name}</div>
                    <a
                      className="link icon-only template-card-menu"
                      onClick={() => menu(t)}
                      aria-label="Menu tréningu"
                    >
                      <Icon f7="ellipsis" />
                    </a>
                  </div>
                  <div className="template-card-exercises">{names.join(' · ') || 'Bez cvikov'}</div>
                  <div className="template-card-meta">
                    {plural(t.items.length, 'cvik', 'cviky', 'cvikov')} ·{' '}
                    {plural(sets, 'séria', 'série', 'sérií')}
                  </div>
                  <Button fill round large className="template-start" onClick={() => void start(t)}>
                    <Icon f7="play_fill" /> Spustiť
                    <Haptic />
                  </Button>
                </li>
              </List>
            )
          })}
        </>
      )}

      <Block className="empty-workout">
        <Button
          tonal
          round
          large
          onClick={() => {
            vibrate()
            void startWorkout()
          }}
        >
          Prázdny tréning
          <Haptic />
        </Button>
      </Block>
    </>
  )
}

// --- Workout running -------------------------------------------------------------------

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

  async function initialRows(exercise: Exercise): Promise<DraftRow[]> {
    const last = await lastPerformance(exercise.id)
    return Array.from({ length: Math.max(1, last?.sets.length ?? 0) }, () => ({}))
  }

  async function handleSelect(picked: Exercise[]) {
    const config = picker
    setPicker(null)
    if (!config || picked.length === 0) return
    if (config.mode === 'add') {
      let index = workout.entries.length
      for (const exercise of picked) {
        const rows = await initialRows(exercise)
        const at = index++
        updateDrafts((d) => {
          d[at] = rows
          return d
        })
        await addEntry(workout.id, exercise.id)
      }
    } else {
      const exercise = picked[0]
      const entry = workout.entries[config.index]
      // Unconfirmed rows were pre-filled for the old exercise – re-fill for the new one.
      if (entry.sets.length === 0) {
        const rows = await initialRows(exercise)
        updateDrafts((d) => {
          d[config.index] = rows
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
        : 'Pridať cviky'

  return (
    <>
      {/* A saved workout already has its exercises – show the pattern grid only for an empty one. */}
      {!workout.templateId && (
        <PatternChecklist
          done={donePatterns}
          onPick={(patternId) => openPicker({ mode: 'add', patternId })}
        />
      )}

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
          <Icon f7="plus" /> Pridať cviky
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
        multiple={pickerConfig.mode === 'add'}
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
              const done = await db.workouts.get(workout.id)
              if (done && !done.templateId) offerSaveAsTemplate(done)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu' }],
      ],
    })
    .open()
}

/** After an ad-hoc workout: "Uložiť ako tréning?" (SPEC). */
function offerSaveAsTemplate(workout: Workout) {
  f7.actions
    .create({
      buttons: [
        [
          {
            text: 'Tréning je uložený v histórii. Uložiť ho aj ako tréning na neskôr?',
            label: true,
          },
          {
            text: 'Uložiť ako tréning',
            onClick: () => openTemplateEditor({ kind: 'new', items: itemsFromWorkout(workout) }),
          },
        ],
        [{ text: 'Nie', strong: true }],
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
