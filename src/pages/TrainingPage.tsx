import { f7, Block, Button, Link, Navbar, NavLeft, NavRight, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import ExerciseCard from '../components/ExerciseCard'
import ExercisePicker from '../components/ExercisePicker'
import BackupReminder from '../components/BackupReminder'
import Glyph from '../components/Glyph'
import Haptic from '../components/Haptic'
import TemplateList from '../components/TemplateList'
import PatternChecklist from '../components/PatternChecklist'
import RestStopwatch from '../components/RestStopwatch'
import WorkoutOverview, { type OverviewItem } from '../components/WorkoutOverview'
import { db } from '../db/db'
import { patternById } from '../db/patterns'
import { templateLastUsed, templatesByRecentUse } from '../db/templates'
import type { Exercise, PatternId, Template, Workout } from '../db/types'
import {
  addEntry,
  cancelWorkout,
  finishWorkout,
  getActiveWorkout,
  lastPerformance,
  removeEntry,
  reorderEntries,
  setEntryNote,
  startWorkout,
  swapEntryExercise,
  type LastPerformance,
} from '../db/workouts'
import { clearDrafts, useDrafts, type DraftRow } from '../hooks/useDrafts'
import { clearRest, markRest, remapRest, shiftRest, unmarkRest, useRest } from '../hooks/useRest'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { showWinner } from '../hooks/useWinner'
import { escapeHtml, exerciseMenuGroup } from '../lib/dialogs'
import { vibrate } from '../lib/haptics'
import { plural } from '../lib/plural'

type PickerState = { mode: 'add'; patternId?: PatternId } | { mode: 'swap'; index: number } | null

export default function TrainingPage() {
  // Wrapped so "loading" (undefined) differs from "no active workout" (null).
  const active = useLiveQuery(async () => ({ workout: (await getActiveWorkout()) ?? null }), [])
  const workout = active?.workout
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
      {/* A running workout has no navbar: its controls are one row on top (ActiveWorkout). */}
      {!workout && (
        <Navbar key="idle" title="Tréning" large transparent>
          <NavLeft>
            <Link href="/settings/" iconOnly aria-label="Nastavenia">
              <Glyph name="sliders" size={22} />
            </Link>
          </NavLeft>
          <NavRight>
            <Link
              iconOnly
              aria-label="Nový tréning"
              onClick={() => openTemplateEditor({ kind: 'new' })}
            >
              <Glyph name="plus" size={22} />
            </Link>
          </NavRight>
        </Navbar>
      )}

      {active && !workout && <Templates />}
      {workout && <ActiveWorkout workout={workout} activeTemplate={activeTemplate} />}
    </Page>
  )
}

// --- No workout running: saved workouts, one tap to start ------------------------------

function Templates() {
  const templates = useLiveQuery(() => templatesByRecentUse(), [])
  const lastUsed = useLiveQuery(() => templateLastUsed(), [])
  if (!templates) return null

  return (
    <>
      {templates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-title">Zatiaľ žiadne uložené tréningy</div>
          <div className="empty-text">
            Poskladaj si tréning z cvikov, sérií a opakovaní. Potom ho spustíš jedným ťuknutím.
          </div>
          <Button large fill onClick={() => openTemplateEditor({ kind: 'new' })}>
            Vytvoriť tréning
            <Haptic />
          </Button>
        </div>
      ) : (
        <>
          <BackupReminder />
          <TemplateList templates={templates} lastUsed={lastUsed} />
        </>
      )}

      <Block className="empty-workout">
        <Button
          tonal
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
  const rest = useRest(workout.id)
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
    shiftRest(workout.id, index)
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
  const [overview, setOverview] = useState(false)
  // Horizontal swipe = previous / next exercise (not on set rows: there it reveals Zmazať).
  const swipe = useRef<{ x: number; y: number } | null>(null)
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

  function onTouchStart(e: React.TouchEvent) {
    const target = e.target as HTMLElement
    const t = e.touches[0]
    swipe.current = target.closest('.swipeout, input') ? null : { x: t.clientX, y: t.clientY }
  }

  function onTouchEnd(e: React.TouchEvent) {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(dy)) return
    if (dx < 0 && current < pages.length - 1) go(current + 1)
    else if (dx > 0 && current > 0) go(current - 1)
  }

  const seen = new Map<string, number>()
  const overviewItems: OverviewItem[] = pages.map((idxs) => ({
    key: (() => {
      const k = idxs.map((i) => workout.entries[i].exerciseId).join('+')
      const n = (seen.get(k) ?? 0) + 1
      seen.set(k, n)
      return `${k}#${n}`
    })(),
    names: idxs.map((i) => exercises?.get(workout.entries[i].exerciseId)?.name ?? 'Neznámy cvik'),
    done: idxs.reduce((n, i) => n + workout.entries[i].sets.length, 0),
    planned: idxs.reduce(
      (n, i) => n + workout.entries[i].sets.length + (drafts[i]?.length ?? 0),
      0,
    ),
    finished: idxs.every(entryDone),
  }))

  // Workout menu; the exercises' own actions live in the exercise list (progress bar › Upraviť).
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

  /** Exercise list › Upraviť › tap: Poznámka / Vymeniť cvik / Odobrať for each exercise of the page. */
  function editPage(p: number) {
    const groups = pages[p].map((i) => {
      const entry = workout.entries[i]
      return exerciseMenuGroup(exercises?.get(entry.exerciseId)?.name ?? 'Neznámy cvik', {
        note: entry.note,
        onNote: (note) => void setEntryNote(workout.id, i, note),
        onSwap: () => {
          setOverview(false)
          openPicker({ mode: 'swap', index: i })
        },
        onRemove: () => void handleRemove(i),
      })
    })
    f7.actions.create({ buttons: [...groups, [{ text: 'Zrušiť', strong: true }]] }).open()
  }

  /** Swipe › Odobrať: the whole page (both exercises of a superset). */
  async function removePage(p: number) {
    for (const i of [...pages[p]].sort((a, b) => b - a)) await handleRemove(i)
  }

  /** Drag in the exercise list: move a page, keep drafts, rest and the shown exercise with it. */
  async function movePage(from: number, to: number) {
    const next = [...pages]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    const order = next.flat()
    updateDrafts((d) => order.map((i) => d[i] ?? []))
    remapRest(workout.id, order)
    setStoredIndex(next.indexOf(pages[current]))
    await reorderEntries(workout.id, order)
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

  // One row on top: menu and progress (no navbar while training). Finishing is at the bottom
  // of the last exercise; leaving without saving is Zrušiť tréning in the menu.
  const top = (
    <div className="focus-top">
      <button type="button" className="focus-menu" onClick={workoutMenu} aria-label="Menu tréningu">
        <Glyph name="more" size={18} />
      </button>
      {pages.length > 0 && (
        <button
          type="button"
          className="focus-progress"
          onClick={() => setOverview(true)}
          aria-label={`Cvik ${current + 1} z ${pages.length}, ${doneSets} z ${totalSets} sérií – zoznam cvikov`}
        >
          <span className="focus-segments">
            {overviewItems.map((item, p) => {
              const ratio = item.planned === 0 ? 0 : item.done / item.planned
              return (
                <span
                  key={p}
                  className={`focus-segment${p === current ? ' is-current' : ''}${ratio >= 1 ? ' is-done' : ''}`}
                  style={{ flexGrow: item.names.length }}
                >
                  <span style={{ width: `${Math.round(ratio * 100)}%` }} />
                </span>
              )
            })}
          </span>
          <span className="focus-count">
            <strong>{current + 1}</strong>/{pages.length}
          </span>
          <Haptic />
        </button>
      )}
    </div>
  )

  // Empty workout without exercises yet: the pattern grid is the starting point.
  if (count === 0) {
    return (
      <>
        {top}
        <div className="block-title">Pohybové vzory</div>
        <div className="block-footer pattern-hint">Ťukni na vzor a vyber k nemu cvik.</div>
        <PatternChecklist
          done={donePatterns}
          onPick={(patternId) => openPicker({ mode: 'add', patternId })}
        />
        <Block className="training-actions">
          <Button large fill onClick={() => openPicker({ mode: 'add' })}>
            Pridať cviky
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
    <div className="focus" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {top}
      {!workout.templateId && (
        <div className="focus-patterns" aria-label={`Pohybové vzory: ${donePatterns.size} z 9`}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => (
            <span key={id} className={donePatterns.has(id as PatternId) ? 'is-done' : ''} />
          ))}
          <em>Vzory {donePatterns.size}/9</em>
        </div>
      )}

      <div
        className={`focus-card is-${direction}${page.length > 1 ? ' is-pair' : ' is-single'}`}
        key={`page-${current}`}
      >
        {page.map((i, n) => {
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
              supersetLabel={supersetLetters.get(i)}
              drafts={drafts[i] ?? []}
              hideMenu
              rest={
                // Always there on the first card (empty before the first set), so
                // confirming a set never pushes the sets down.
                n === 0 ? <RestStopwatch start={rest?.at} compact={page.length > 1} /> : undefined
              }
              onDraftsChange={(rows) =>
                updateDrafts((d) => {
                  d[i] = rows
                  return d
                })
              }
              onSwap={() => openPicker({ mode: 'swap', index: i })}
              onRemove={() => void handleRemove(i)}
              onSetConfirmed={(set) => markRest(workout.id, i, set)}
              onSetRemoved={(set) => unmarkRest(workout.id, i, set)}
            />
          )
        })}
      </div>

      <div className="focus-nav">
        <Button
          large
          tonal
          className="focus-prev"
          aria-label="Predošlý cvik"
          disabled={current === 0}
          onClick={() => go(current - 1)}
        >
          <Glyph name="left" size={22} />
          <Haptic />
        </Button>
        {current < pages.length - 1 ? (
          <Button
            large
            fill={currentDone}
            tonal={!currentDone}
            className="focus-next"
            onClick={() => go(current + 1)}
          >
            {pages[current + 1].length > 1 ? 'Ďalej: superséria' : 'Ďalší cvik'}
            <Haptic />
          </Button>
        ) : (
          <Button
            large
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
      <WorkoutOverview
        opened={overview}
        items={overviewItems}
        current={current}
        onPick={(p) => {
          setOverview(false)
          if (p !== current) go(p)
        }}
        onEdit={editPage}
        onRemove={(p) => void removePage(p)}
        onMove={(from, to) => void movePage(from, to)}
        onClose={() => setOverview(false)}
      />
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
            onClick: async () => {
              vibrate(20)
              await finishWorkout(workout.id)
              clearDrafts(workout.id)
              clearRest(workout.id)
              localStorage.removeItem(`workout-tracker:focus:${workout.id}`)
              showWinner(workout.id)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu', strong: true }],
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
              clearRest(workout.id)
              localStorage.removeItem(`workout-tracker:focus:${workout.id}`)
            },
          },
        ],
        [{ text: 'Pokračovať v tréningu', strong: true }],
      ],
    })
    .open()
}
