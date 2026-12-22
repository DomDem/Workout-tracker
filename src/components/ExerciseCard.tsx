import { Icon, List } from 'framework7-react'
import { useState } from 'react'

import type { Exercise, TemplateItem, WorkoutEntry, WorkoutSet } from '../db/types'
import { addSet, removeSet, setEntryNote, updateSet, type LastPerformance } from '../db/workouts'
import type { DraftRow } from '../hooks/useDrafts'
import {
  formatLastTime,
  formatRepsRange,
  formatWeight,
  parseReps,
  parseWeight,
} from '../lib/format'
import { vibrate } from '../lib/haptics'
import { plural } from '../lib/plural'
import { prefillFor } from '../lib/prefill'
import ExerciseIcon from './ExerciseIcon'
import Haptic from './Haptic'

interface Props {
  workoutId: string
  index: number
  entry: WorkoutEntry
  exercise: Exercise | undefined
  last: LastPerformance | undefined
  drafts: DraftRow[]
  onDraftsChange: (rows: DraftRow[]) => void
  onMenu: () => void
  /** Hide the "Minule" line (editing a past workout). */
  hideLast?: boolean
  /** The saved workout's plan for this exercise (rep ranges, technique note). */
  plan?: TemplateItem
  /** "Superséria A1" etc. */
  supersetLabel?: string
  /** The page already shows the large drawing (focus mode). */
  hideIcon?: boolean
}

interface Row {
  key: string
  confirmed: boolean
  /** index into entry.sets (confirmed) or drafts (draft) */
  i: number
  weight: string
  reps: string
}

const toText = (n: number | undefined, fmt: (n: number) => string = String) =>
  n === undefined ? '' : fmt(n)

export default function ExerciseCard(props: Props) {
  const { workoutId, index, entry, exercise, last, drafts, onDraftsChange, onMenu, hideLast } =
    props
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
    rows.push({ key: `d${i}`, confirmed: false, i, weight, reps })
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
    await addSet(workoutId, index, { weight, reps })
  }

  async function unconfirm(row: Row) {
    vibrate()
    setOptimistic(sets.filter((_, j) => j !== row.i))
    onDraftsChange([{ weight: row.weight, reps: row.reps }, ...drafts])
    await removeSet(workoutId, index, row.i)
  }

  async function remove(row: Row) {
    if (row.confirmed) {
      setOptimistic(sets.filter((_, j) => j !== row.i))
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

  return (
    <List strong inset className="exercise-card">
      <li className="exercise-card-header">
        {!props.hideIcon && <ExerciseIcon exercise={exercise} size={44} />}
        <div className="exercise-card-title">
          {supersetLabel && <div className="superset-label">{supersetLabel}</div>}
          <div className="exercise-name">{exercise?.name ?? 'Neznámy cvik'}</div>
          {!hideLast && <div className="exercise-last">{formatLastTime(last)}</div>}
          {plan && <div className="exercise-plan">{formatPlan(plan)}</div>}
          {/* Compact (superset) layout: one line with last time + plan. */}
          {(!hideLast || plan) && (
            <div className="exercise-info-compact">
              {[!hideLast ? formatLastTime(last) : '', plan ? formatPlan(plan) : '']
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}
        </div>
        <a className="link icon-only exercise-menu" onClick={onMenu} aria-label="Menu cviku">
          <Icon f7="ellipsis_circle" />
        </a>
      </li>

      {rows.map((row, n) => (
        <li key={`row-${n}`} className={`swipeout set-row${row.confirmed ? ' is-confirmed' : ''}`}>
          <div className="swipeout-content set-row-content">
            <span className="set-number">{n + 1}</span>
            <SetInput
              kind="weight"
              value={row.weight}
              invalid={invalid === `${row.key}-w`}
              onChange={(v) => !row.confirmed && setDraft(row.i, { weight: v })}
              onCommit={(v) => (row.confirmed ? saveConfirmed(row, 'weight', v) : true)}
              confirmed={row.confirmed}
            />
            <span className="set-times">×</span>
            <SetInput
              kind="reps"
              value={row.reps}
              placeholder={repsHint(n)}
              invalid={invalid === `${row.key}-r`}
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
              <Icon f7={row.confirmed ? 'checkmark_alt_circle_fill' : 'checkmark_alt_circle'} />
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
          <Icon f7="plus" /> Séria
          <Haptic />
        </a>
        <NoteField note={entry.note} onSave={(note) => void setEntryNote(workoutId, index, note)} />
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
  onChange: (value: string) => void
  /** Returns false when the value was rejected (input reverts). */
  onCommit: (value: string) => boolean | Promise<boolean>
}) {
  const { kind, value, invalid, confirmed, onChange, onCommit, placeholder } = props
  // Confirmed rows edit a local copy and save on blur.
  const [editing, setEditing] = useState<string | null>(null)
  const shown = confirmed && editing !== null ? editing : value

  return (
    <label className={`set-field${invalid ? ' is-invalid' : ''}`}>
      <input
        className="set-input"
        type="text"
        inputMode={kind === 'weight' ? 'decimal' : 'numeric'}
        enterKeyHint="done"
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
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {kind === 'weight' && <span className="set-unit">kg</span>}
    </label>
  )
}

function NoteField({ note, onSave }: { note?: string; onSave: (note: string) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(note ?? '')
  // Keep in sync when the stored note changes elsewhere.
  const [synced, setSynced] = useState(note)
  if (synced !== note) {
    setSynced(note)
    setText(note ?? '')
  }

  if (!open && !note) {
    return (
      <a className="link add-note" onClick={() => setOpen(true)}>
        Poznámka
      </a>
    )
  }
  return (
    <input
      className="note-input"
      type="text"
      placeholder="Poznámka (kruhy, gumy, variant…)"
      value={text}
      autoFocus={open && !note}
      enterKeyHint="done"
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        onSave(text)
        if (!text.trim()) setOpen(false)
      }}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}

/** "Plán: 2 × 6–8 · dorovnanie" */
function formatPlan(plan: TemplateItem): string {
  const reps = formatRepsRange(plan.sets[0] ?? { reps: null })
  const n = plan.sets.length
  const parts = [reps ? `${n} × ${reps}` : plural(n, 'séria', 'série', 'sérií')]
  if (plan.note) parts.push(plan.note)
  return `Plán: ${parts.join(' · ')}`
}
