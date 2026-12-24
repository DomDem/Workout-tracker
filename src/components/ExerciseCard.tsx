import { List } from 'framework7-react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import type { Exercise, TemplateItem, WorkoutEntry, WorkoutSet } from '../db/types'
import { addSet, removeSet, setEntryNote, updateSet, type LastPerformance } from '../db/workouts'
import type { DraftRow } from '../hooks/useDrafts'
import { openExerciseMenu } from '../lib/dialogs'
import {
  formatLastTime,
  formatRepsRange,
  formatSets,
  formatShortDate,
  formatWeight,
  parseReps,
  parseWeight,
} from '../lib/format'
import { vibrate } from '../lib/haptics'
import { plural } from '../lib/plural'
import { prefillFor } from '../lib/prefill'
import Glyph from './Glyph'
import Haptic from './Haptic'
import OneArmTag from './OneArmTag'

interface Props {
  workoutId: string
  index: number
  entry: WorkoutEntry
  exercise: Exercise | undefined
  last: LastPerformance | undefined
  drafts: DraftRow[]
  /** No ⋯ on the card: while training its actions live in the workout menu on top. */
  hideMenu?: boolean
  /** Shown between the exercise name and its sets (the rest stopwatch). */
  rest?: ReactNode
  onDraftsChange: (rows: DraftRow[]) => void
  /** Menu ⋯ → Vymeniť cvik. */
  onSwap: () => void
  /** Menu ⋯ → Odobrať z tréningu. */
  onRemove: () => void
  /** Hide the "Minule" line (editing a past workout). */
  hideLast?: boolean
  /** The saved workout's plan for this exercise (rep ranges, technique note). */
  plan?: TemplateItem
  /** "A1" etc. for exercises in a superset. */
  supersetLabel?: string
  /** A set was confirmed (index into entry.sets) – starts the rest stopwatch. */
  onSetConfirmed?: (set: number) => void
  /** A confirmed set was undone or deleted. */
  onSetRemoved?: (set: number) => void
}

interface Row {
  key: string
  confirmed: boolean
  /** index into entry.sets (confirmed) or drafts (draft) */
  i: number
  weight: string
  reps: string
  /** The value is taken over from last time (or the row above), not typed today. */
  prefilledWeight?: boolean
  prefilledReps?: boolean
}

const toText = (n: number | undefined, fmt: (n: number) => string = String) =>
  n === undefined ? '' : fmt(n)

export default function ExerciseCard(props: Props) {
  const { workoutId, index, entry, exercise, last, drafts, onDraftsChange, hideLast } = props
  const { plan, supersetLabel } = props
  const [invalid, setInvalid] = useState<string | null>(null)

  // Optimistic sets: shown immediately on ✓ / undo, until the database write comes back.
  // Without this the row would briefly disappear (draft removed, set not yet stored).
  const [optimistic, setOptimistic] = useState<WorkoutSet[] | null>(null)
  const stored = JSON.stringify(entry.sets)
  // Render-time adjustment: drop the overlay once the stored sets caught up.
  if (optimistic && JSON.stringify(optimistic) === stored) setOptimistic(null)
  const sets = optimistic ?? entry.sets

  // Build rows: confirmed sets first, then drafts pre-filled from last time.
  const resolved: Array<Partial<WorkoutSet>> = [...sets]
  const rows: Row[] = sets.map((s, i) => ({
    key: `c${i}`,
    confirmed: true,
    i,
    weight: formatWeight(s.weight),
    reps: String(s.reps),
  }))
  drafts.forEach((d, i) => {
    const pre = prefillFor(resolved.length, last?.sets, resolved)
    const weight = d.weight ?? toText(pre.weight, formatWeight)
    const reps = d.reps ?? toText(pre.reps)
    resolved.push({ weight: parseWeight(weight) ?? undefined, reps: parseReps(reps) ?? undefined })
    rows.push({
      key: `d${i}`,
      confirmed: false,
      i,
      weight,
      reps,
      prefilledWeight: d.weight === undefined && weight !== '',
      prefilledReps: d.reps === undefined && reps !== '',
    })
  })
  const repsHint = (n: number) => {
    const p = plan?.sets[Math.min(n, (plan?.sets.length ?? 1) - 1)]
    return p ? formatRepsRange(p) : ''
  }

  function setDraft(i: number, patch: DraftRow) {
    onDraftsChange(drafts.map((d, j) => (j === i ? { ...d, ...patch } : d)))
  }

  async function confirm(row: Row) {
    const weight = parseWeight(row.weight)
    const reps = parseReps(row.reps)
    if (weight === null || reps === null) {
      setInvalid(`${row.key}-${weight === null ? 'w' : 'r'}`)
      vibrate(30)
      return
    }
    setInvalid(null)
    vibrate()
    setOptimistic([...sets, { weight, reps }])
    onDraftsChange(drafts.filter((_, j) => j !== row.i))
    props.onSetConfirmed?.(sets.length)
    await addSet(workoutId, index, { weight, reps })
  }

  async function unconfirm(row: Row) {
    vibrate()
    setOptimistic(sets.filter((_, j) => j !== row.i))
    onDraftsChange([{ weight: row.weight, reps: row.reps }, ...drafts])
    props.onSetRemoved?.(row.i)
    await removeSet(workoutId, index, row.i)
  }

  async function remove(row: Row) {
    if (row.confirmed) {
      setOptimistic(sets.filter((_, j) => j !== row.i))
      props.onSetRemoved?.(row.i)
      await removeSet(workoutId, index, row.i)
    } else onDraftsChange(drafts.filter((_, j) => j !== row.i))
  }

  async function saveConfirmed(row: Row, field: 'weight' | 'reps', text: string) {
    const set = sets[row.i]
    const next = { ...set }
    if (field === 'weight') {
      const w = parseWeight(text)
      if (w === null) return false
      next.weight = w
    } else {
      const r = parseReps(text)
      if (r === null) return false
      next.reps = r
    }
    setOptimistic(sets.map((s, j) => (j === row.i ? next : s)))
    await updateSet(workoutId, index, row.i, next)
    return true
  }

  const name = exercise?.name ?? 'Neznámy cvik'
  const hasLast = Boolean(last && last.sets.length > 0)
  const nameRef = useFitName(name)
  const nextRow = rows.findIndex((r) => !r.confirmed)
  const tag = exercise?.unilateral ? <OneArmTag /> : null

  function menu() {
    openExerciseMenu(name, {
      note: entry.note,
      onNote: (note) => void setEntryNote(workoutId, index, note),
      onSwap: props.onSwap,
      onRemove: props.onRemove,
    })
  }

  return (
    <List strong inset className="exercise-card">
      <li className="exercise-card-header">
        <div className="exercise-card-title">
          {supersetLabel && <div className="superset-label">{supersetLabel} · Superséria</div>}
          <div className="exercise-name">
            <span className="exercise-name-text" ref={nameRef}>
              {name}
            </span>
          </div>
          {hideLast && tag}
          {/* Fixed height on the training screen, so the sets below never move. */}
          <div className="exercise-info">
            {!hideLast && (
              <div className="exercise-last">
                {tag}
                {hasLast && last ? (
                  <>
                    <span className="exercise-last-label">Minule</span>{' '}
                    <span className="exercise-last-sets">{formatSets(last.sets)}</span>
                    <span className="exercise-last-date"> · {formatShortDate(last.date)}</span>
                  </>
                ) : (
                  'Prvýkrát'
                )}
              </div>
            )}
            {(plan || entry.note) && (
              <div className="exercise-more">
                {plan && formatPlan(plan)}
                {plan && entry.note && ' · '}
                {entry.note && <span className="exercise-note-inline">{entry.note}</span>}
              </div>
            )}
          </div>
          {/* Compact (superset) layout: one line with last time + plan. */}
          {(!hideLast || plan) && (
            <div className="exercise-info-compact">
              {tag}
              {[!hideLast ? formatLastTime(last) : '', plan ? formatPlan(plan) : '', entry.note]
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}
        </div>
        {!props.hideMenu && (
          <a className="link icon-only exercise-menu" onClick={menu} aria-label="Menu cviku">
            <Glyph name="more" size={20} />
          </a>
        )}
      </li>
      {props.rest && <li className="exercise-card-rest">{props.rest}</li>}

      {rows.map((row, n) => (
        <li
          key={`row-${n}`}
          className={`swipeout set-row${row.confirmed ? ' is-confirmed' : ''}${n === nextRow ? ' is-next' : ''}`}
        >
          <div className="swipeout-content set-row-content">
            <span className="set-number">{n + 1}</span>
            <SetInput
              kind="weight"
              value={row.weight}
              invalid={invalid === `${row.key}-w`}
              prefilled={row.prefilledWeight}
              onChange={(v) => !row.confirmed && setDraft(row.i, { weight: v })}
              onCommit={(v) => (row.confirmed ? saveConfirmed(row, 'weight', v) : true)}
              confirmed={row.confirmed}
            />
            <SetInput
              kind="reps"
              value={row.reps}
              placeholder={repsHint(n)}
              invalid={invalid === `${row.key}-r`}
              prefilled={row.prefilledReps}
              onChange={(v) => !row.confirmed && setDraft(row.i, { reps: v })}
              onCommit={(v) => (row.confirmed ? saveConfirmed(row, 'reps', v) : true)}
              confirmed={row.confirmed}
            />
            <div
              role="button"
              aria-label={row.confirmed ? 'Zrušiť potvrdenie série' : 'Potvrdiť sériu'}
              className="set-check"
              onClick={() => void (row.confirmed ? unconfirm(row) : confirm(row))}
            >
              <Glyph name="check" size={22} />
              <Haptic />
            </div>
          </div>
          <div className="swipeout-actions-right">
            <a className="swipeout-close color-red" onClick={() => void remove(row)}>
              Zmazať
            </a>
          </div>
        </li>
      ))}

      <li className="exercise-card-actions">
        <a className="link add-set" onClick={() => onDraftsChange([...drafts, {}])}>
          + Séria
          <Haptic />
        </a>
      </li>
    </List>
  )
}

function SetInput(props: {
  kind: 'weight' | 'reps'
  value: string
  placeholder?: string
  invalid: boolean
  confirmed: boolean
  /** Shown greyed: a value from last time, not typed today. */
  prefilled?: boolean
  onChange: (value: string) => void
  /** Returns false when the value was rejected (input reverts). */
  onCommit: (value: string) => boolean | Promise<boolean>
}) {
  const { kind, value, invalid, confirmed, prefilled, onChange, onCommit, placeholder } = props
  // Confirmed rows edit a local copy and save on blur.
  const [editing, setEditing] = useState<string | null>(null)
  const shown = confirmed && editing !== null ? editing : value

  return (
    <label
      className={`set-field${invalid ? ' is-invalid' : ''}${prefilled ? ' is-prefilled' : ''}`}
    >
      <input
        className="set-input"
        type="text"
        inputMode={kind === 'weight' ? 'decimal' : 'numeric'}
        enterKeyHint="next"
        autoComplete="off"
        placeholder={placeholder || (kind === 'weight' ? '–' : 'opak.')}
        aria-label={kind === 'weight' ? 'Váha v kg' : 'Opakovania'}
        value={shown}
        onFocus={(e) => {
          if (confirmed) setEditing(value)
          e.currentTarget.select()
        }}
        onChange={(e) => (confirmed ? setEditing(e.target.value) : onChange(e.target.value))}
        onBlur={async (e) => {
          const text = e.target.value
          if (confirmed && text !== value) await onCommit(text)
          setEditing(null)
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          focusNextField(e.currentTarget)
        }}
      />
      {kind === 'weight' && <span className="set-unit">kg</span>}
    </label>
  )
}

/** Enter in a set field: on to the next field of the card (weight → reps → next set). */
function focusNextField(input: HTMLInputElement) {
  const fields = [...(input.closest('.exercise-card')?.querySelectorAll('.set-input') ?? [])]
  const next = fields[fields.indexOf(input) + 1] as HTMLInputElement | undefined
  if (next) next.focus()
  else input.blur()
}

/**
 * On the training screen the name is the hero: it shrinks until it fits two lines without
 * breaking a word, so every exercise takes the same height.
 */
function useFitName(name: string) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const box = el?.parentElement
    if (!el || !box) return
    const fit = () => {
      el.style.fontSize = ''
      if (!box.closest('.focus-card.is-single')) return
      const max = parseFloat(getComputedStyle(box).fontSize)
      box.style.setProperty('--name-size', `${max}px`)
      let size = max
      const fits = () =>
        el.offsetHeight <= 2 * 0.92 * size + 2 && el.scrollWidth <= box.clientWidth + 1
      while (size > 26 && !fits()) {
        size -= 2
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    void document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [name])
  return ref
}

/** "Plán 2 × 6–8 · dorovnanie" */
function formatPlan(plan: TemplateItem): string {
  const reps = formatRepsRange(plan.sets[0] ?? { reps: null })
  const n = plan.sets.length
  const parts = [reps ? `${n} × ${reps}` : plural(n, 'séria', 'série', 'sérií')]
  if (plan.note) parts.push(plan.note)
  return `Plán ${parts.join(' · ')}`
}
