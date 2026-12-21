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
  NavTitle,
  Page,
} from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo, useState } from 'react'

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
  const now = useNow()
  // Like Hevy: a running workout gets the whole screen (tab bar hidden).
  const hasWorkout = Boolean(workout)
  useEffect(() => {
    document.documentElement.classList.toggle('workout-running', hasWorkout)
    return () => document.documentElement.classList.remove('workout-running')
  }, [hasWorkout])
  const activeTemplate = useLiveQuery(
    async () => (workout?.templateId ? db.templates.get(workout.templateId) : undefined),
    [workout?.templateId],
  )

  return (
    <Page className={`training-page${workout ? ' is-active' : ''}`}>
      {workout ? (
        <Navbar key="active">
          <NavTitle subtitle={`${formatElapsed(workout.date, now)}`}>
            {activeTemplate?.name ?? 'Tréning'}
          </NavTitle>
          <NavRight>
            <Link onClick={() => confirmFinish(workout)}>
              <strong>Dokončiť</strong>
            </Link>
          </NavRight>
        </Navbar>
      ) : (
        <Navbar key="idle" title="Tréning" large transparent>
          <NavLeft>
            <Link href="/settings/" iconF7="gear_alt" iconOnly aria-label="Nastavenia" />
          </NavLeft>
          <NavRight>
            <Link
              iconF7="plus"
              iconOnly
              aria-label="Nový tréning"
              onClick={() => openTemplateEditor({ kind: 'new' })}
            />
          </NavRight>
        </Navbar>
      )}

      {active && !workout && <Templates />}
      {workout && <ActiveWorkout workout={workout} activeTemplate={activeTemplate} />}
    </Page>
  )
}

/** Re-renders every 30 s (for the elapsed time in the navbar). */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])
  return now
}

function formatElapsed(fromIso: string, now: number): string {
  const min = Math.max(0, Math.floor((now - Date.parse(fromIso)) / 60000))
  const h = Math.floor(min / 60)
  return h > 0 ? `${h} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`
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

function ActiveWorkout({
  workout,
  activeTemplate,
}: {
  workout: Workout
  activeTemplate: Template | undefined
}) {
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
      // Show the first newly added exercise (new exercises are never in a superset).
      setStoredIndex(pages.length)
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
    // Stay on the same page if it still exists, else the one before.
    setStoredIndex(Math.max(0, Math.min(current, pages.length - 2)))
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

  // --- Focus mode: one exercise (or one superset) at a time ---
  const count = workout.entries.length
  const pages = toPages(workout.entries)
  const [storedIndex, setStoredIndex] = useFocusIndex(workout.id)
  const current = Math.min(
    Math.max(0, storedIndex ?? firstUnfinishedPage(workout, drafts, pages)),
    Math.max(0, pages.length - 1),
  )
  // Pin the initially shown page, so confirming its last set doesn't jump away.
  useEffect(() => {
    if (storedIndex === null && pages.length > 0) setStoredIndex(current)
  }, [storedIndex, pages.length, current, setStoredIndex])
  // Remember the direction of the last move for the slide animation.
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const page = pages[current] ?? []
  const doneSets = workout.entries.reduce((n, e) => n + e.sets.length, 0)
  const totalSets = workout.entries.reduce(
    (n, e, i) => n + e.sets.length + (drafts[i]?.length ?? 0),
    0,
  )
  const entryDone = (i: number) =>
    workout.entries[i].sets.length > 0 && (drafts[i]?.length ?? 0) === 0
  const currentDone = page.length > 0 && page.every(entryDone)
  const supersetLetters = supersetLetterMap(pages)
  const planFor = (exerciseId: string) =>
    activeTemplate?.items.find((i) => i.exerciseId === exerciseId)

  function go(index: number) {
    vibrate()
    setDirection(index < current ? 'prev' : 'next')
    setStoredIndex(Math.min(Math.max(0, index), pages.length - 1))
  }

  function workoutMenu() {
    f7.actions
      .create({
        buttons: [
          [
            { text: 'Pridať cviky', onClick: () => openPicker({ mode: 'add' }) },
            { text: 'Zrušiť tréning', color: 'red', onClick: () => confirmCancel(workout) },
          ],
          [{ text: 'Späť', strong: true }],
        ],
      })
      .open()
  }

  const picker_ = (
    <ExercisePicker
      opened={picker !== null}
      title={pickerTitle}
      patternId={pickerConfig.mode === 'add' ? pickerConfig.patternId : undefined}
      usedIds={new Set(exerciseIds)}
      multiple={pickerConfig.mode === 'add'}
      onSelect={(e) => void handleSelect(e)}
      onClose={() => setPicker(null)}
    />
  )

  // Empty workout without exercises yet: the pattern grid is the starting point.
  if (count === 0) {
    return (
      <>
        <div className="block-title">Pohybové vzory</div>
        <div className="block-footer pattern-hint">Ťukni na vzor a vyber k nemu cvik.</div>
        <PatternChecklist
          done={donePatterns}
          onPick={(patternId) => openPicker({ mode: 'add', patternId })}
        />
        <Block className="training-actions">
          <Button large tonal round onClick={() => openPicker({ mode: 'add' })}>
            <Icon f7="plus" /> Pridať cviky
            <Haptic />
          </Button>
          <Button color="red" onClick={() => confirmCancel(workout)}>
            Zrušiť tréning
          </Button>
        </Block>
        {picker_}
      </>
    )
  }

  return (
    <div className="focus">
      <div className="focus-progress">
        <div className="focus-progress-text">
          <span>
            {page.length > 1 ? 'Superséria' : 'Cvik'} <strong>{current + 1}</strong> /{' '}
            {pages.length}
          </span>
          <span>
            <strong>{doneSets}</strong> / {totalSets} sérií
          </span>
          <a className="link icon-only focus-menu" onClick={workoutMenu} aria-label="Menu tréningu">
            <Icon f7="ellipsis_circle" />
          </a>
        </div>
        <div className="focus-segments" role="tablist">
          {pages.map((idxs, p) => {
            const planned = idxs.reduce(
              (n, i) => n + workout.entries[i].sets.length + (drafts[i]?.length ?? 0),
              0,
            )
            const done = idxs.reduce((n, i) => n + workout.entries[i].sets.length, 0)
            const ratio = planned === 0 ? 0 : done / planned
            const names = idxs.map((i) => exercises?.get(workout.entries[i].exerciseId)?.name)
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={p === current}
                aria-label={names.join(' + ') || `Cvik ${p + 1}`}
                className={`focus-segment${p === current ? ' is-current' : ''}${ratio >= 1 ? ' is-done' : ''}${idxs.length > 1 ? ' is-superset' : ''}`}
                style={{ flexGrow: idxs.length }}
                onClick={() => go(p)}
              >
                <span style={{ width: `${Math.round(ratio * 100)}%` }} />
              </button>
            )
          })}
        </div>
        {!workout.templateId && (
          <div className="focus-patterns" aria-label={`Pohybové vzory: ${donePatterns.size} z 9`}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => (
              <span key={id} className={donePatterns.has(id as PatternId) ? 'is-done' : ''} />
            ))}
            <em>Vzory {donePatterns.size}/9</em>
          </div>
        )}
      </div>

      <div
        className={`focus-card is-${direction}${page.length > 1 ? ' is-compact' : ''}`}
        key={`page-${current}`}
      >
        {page.map((i) => {
          const entry = workout.entries[i]
          return (
            <ExerciseCard
              key={`${i}-${entry.exerciseId}`}
              workoutId={workout.id}
              index={i}
              entry={entry}
              exercise={exercises?.get(entry.exerciseId)}
              last={lasts?.get(entry.exerciseId)}
              plan={planFor(entry.exerciseId)}
              supersetLabel={
                supersetLetters.get(i) ? `Superséria ${supersetLetters.get(i)}` : undefined
              }
              drafts={drafts[i] ?? []}
              onDraftsChange={(rows) =>
                updateDrafts((d) => {
                  d[i] = rows
                  return d
                })
              }
              onMenu={() =>
                openExerciseMenu(
                  exercises?.get(entry.exerciseId)?.name ?? 'Cvik',
                  () => openPicker({ mode: 'swap', index: i }),
                  () => void handleRemove(i),
                )
              }
            />
          )
        })}
      </div>

      <div className="focus-nav">
        <Button
          large
          round
          tonal
          className="focus-prev"
          disabled={current === 0}
          onClick={() => go(current - 1)}
        >
          <Icon f7="chevron_left" />
          <Haptic />
        </Button>
        {current < pages.length - 1 ? (
          <Button
            large
            round
            fill={currentDone}
            tonal={!currentDone}
            className="focus-next"
            onClick={() => go(current + 1)}
          >
            {pages[current + 1].length > 1 ? 'Ďalej: superséria' : 'Ďalší cvik'}{' '}
            <Icon f7="chevron_right" />
            <Haptic />
          </Button>
        ) : (
          <Button
            large
            round
            fill={currentDone}
            tonal={!currentDone}
            className="focus-next"
            onClick={() => confirmFinish(workout)}
          >
            Dokončiť tréning
            <Haptic />
          </Button>
        )}
      </div>
      {picker_}
    </div>
  )
}

/** Groups entry indexes into pages: consecutive entries with the same supersetId share a page. */
function toPages(entries: Workout['entries']): number[][] {
  const pages: number[][] = []
  entries.forEach((e, i) => {
    const prev = pages.at(-1)
    const prevEntry = prev ? entries[prev[prev.length - 1]] : undefined
    if (prev && e.supersetId && prevEntry?.supersetId === e.supersetId) prev.push(i)
    else pages.push([i])
  })
  return pages
}

/** entry index → "A1", "A2", "B1"… for entries in supersets. */
function supersetLetterMap(pages: number[][]): Map<number, string> {
  const map = new Map<number, string>()
  let letter = 0
  for (const page of pages) {
    if (page.length < 2) continue
    const l = String.fromCharCode(65 + letter++)
    page.forEach((i, k) => map.set(i, `${l}${k + 1}`))
  }
  return map
}

/** First page that still has an exercise with unconfirmed rows (or no sets). */
function firstUnfinishedPage(workout: Workout, drafts: DraftRow[][], pages: number[][]): number {
  const p = pages.findIndex((idxs) =>
    idxs.some((i) => (drafts[i]?.length ?? 0) > 0 || workout.entries[i].sets.length === 0),
  )
  return p === -1 ? 0 : p
}

/** Which exercise is on screen, remembered per workout (survives closing the app). */
function useFocusIndex(workoutId: string) {
  const key = `workout-tracker:focus:${workoutId}`
  const [value, setValue] = useState<number | null>(() => {
    const raw = localStorage.getItem(key)
    return raw === null ? null : Number(raw)
  })
  const set = useCallback(
    (v: number) => {
      localStorage.setItem(key, String(v))
      setValue(v)
    },
    [key],
  )
  return [value, set] as const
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
              localStorage.removeItem(`workout-tracker:focus:${workout.id}`)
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
              localStorage.removeItem(`workout-tracker:focus:${workout.id}`)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu', strong: true }],
      ],
    })
    .open()
}
