import {
  f7,
  Button,
  Link,
  List,
  Navbar,
  NavLeft,
  NavRight,
  NavTitle,
  Page,
  Popup,
} from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'

import { db } from '../db/db'
import { patternById } from '../db/patterns'
import { nextTemplateName, saveTemplate } from '../db/templates'
import type { Exercise, PatternId, Template, TemplateItem } from '../db/types'
import { lastPerformance, type LastPerformance } from '../db/workouts'
import { escapeHtml } from '../lib/dialogs'
import {
  formatLastTime,
  formatRepsRange,
  formatWeight,
  parseRepsRange,
  parseWeight,
} from '../lib/format'
import { vibrate } from '../lib/haptics'
import ExercisePicker from './ExercisePicker'
import Glyph from './Glyph'
import Haptic from './Haptic'

/** What the editor opens with: an existing template, or a new one (optionally pre-filled). */
export type EditorTarget =
  { kind: 'edit'; template: Template } | { kind: 'new'; name?: string; items?: TemplateItem[] }

interface RowText {
  weight: string
  reps: string
}

interface ItemState {
  key: number
  exerciseId: string
  rows: RowText[]
  note: string
  supersetId?: string
}

let nextKey = 1

function toState(items: TemplateItem[] = []): ItemState[] {
  return items.map((i) => ({
    key: nextKey++,
    exerciseId: i.exerciseId,
    rows: i.sets.map((s) => ({
      weight: s.weight === null ? '' : formatWeight(s.weight),
      reps: formatRepsRange(s),
    })),
    note: i.note ?? '',
    supersetId: i.supersetId,
  }))
}

interface Props {
  target: EditorTarget | null
  onClose: () => void
}

/** Full-screen modal for building a saved workout (routine), like Hevy's routine editor. */
export default function TemplateEditor({ target, onClose }: Props) {
  return (
    <Popup className="template-editor" opened={target !== null} onPopupClosed={onClose} push>
      {target && (
        <EditorBody key={target.kind === 'edit' ? target.template.id : 'new'} target={target} />
      )}
    </Popup>
  )
}

function EditorBody({ target }: { target: EditorTarget }) {
  const initial = target.kind === 'edit' ? target.template : target
  // null = untouched new workout: shows the suggested name.
  const [name, setName] = useState<string | null>(
    target.kind === 'new' && !initial.name ? null : (initial.name ?? ''),
  )
  const [items, setItems] = useState<ItemState[]>(() => toState(initial.items))
  const [invalid, setInvalid] = useState<string | null>(null)
  // A new, empty workout starts right in the exercise list: pick several, add, save.
  const startsEmpty = target.kind === 'new' && !initial.items?.length
  const [picker, setPicker] = useState<
    { mode: 'add'; patternId?: PatternId } | { mode: 'swap'; key: number } | null
  >(startsEmpty ? { mode: 'add' } : null)

  // A new workout gets the next free name ("Tréning D"); one tap on the field selects it.
  const takenNames = useLiveQuery(async () => (await db.templates.toArray()).map((t) => t.name), [])
  const suggested = takenNames ? nextTemplateName(takenNames) : ''
  const shownName = name ?? suggested
  const [pickerConfig, setPickerConfig] = useState<NonNullable<typeof picker>>({ mode: 'add' })

  const exercises = useLiveQuery(
    async () => new Map((await db.exercises.toArray()).map((e) => [e.id, e])),
    [],
  )
  const idsKey = [...new Set(items.map((i) => i.exerciseId))].join(',')
  const lasts = useLiveQuery(async () => {
    const map = new Map<string, LastPerformance | undefined>()
    for (const id of idsKey.split(',').filter(Boolean)) map.set(id, await lastPerformance(id))
    return map
  }, [idsKey])

  const covered = useMemo(() => {
    const s = new Set<PatternId>()
    for (const i of items) {
      const ex = exercises?.get(i.exerciseId)
      if (ex) s.add(ex.patternId)
    }
    return s
  }, [items, exercises])

  const finalName = shownName.trim()
  const canSave = finalName !== '' && items.length > 0

  function openPicker(state: NonNullable<typeof picker>) {
    setPickerConfig(state)
    setPicker(state)
  }

  function rowsFor(last: LastPerformance | undefined): RowText[] {
    // Default: as many sets as last time, reps from last time; weight left empty
    // (= taken from last time when the workout starts). First time: 3 empty sets.
    if (last && last.sets.length > 0) {
      return last.sets.map((s) => ({ weight: '', reps: String(s.reps) }))
    }
    return [0, 1, 2].map(() => ({ weight: '', reps: '' }))
  }

  async function handlePicked(picked: Exercise[]) {
    const config = picker
    setPicker(null)
    if (!config) return
    const withRows = await Promise.all(
      picked.map(async (e) => {
        const last = lasts?.get(e.id) ?? (await lastPerformance(e.id))
        return { key: nextKey++, exerciseId: e.id, rows: rowsFor(last), note: '' }
      }),
    )
    if (config.mode === 'add') setItems((cur) => [...cur, ...withRows])
    else
      setItems((cur) =>
        cur.map((i) => (i.key === config.key ? { ...i, exerciseId: withRows[0].exerciseId } : i)),
      )
  }

  function updateItem(key: number, fn: (item: ItemState) => ItemState) {
    setItems((cur) => cur.map((i) => (i.key === key ? fn(i) : i)))
  }

  function move(key: number, delta: number) {
    setItems((cur) => {
      const i = cur.findIndex((x) => x.key === key)
      const j = i + delta
      if (j < 0 || j >= cur.length) return cur
      const next = [...cur]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function itemMenu(item: ItemState, index: number) {
    const ex = exercises?.get(item.exerciseId)
    f7.actions
      .create({
        buttons: [
          [
            { text: escapeHtml(ex?.name ?? 'Cvik'), label: true },
            ...(index > 0 ? [{ text: 'Posunúť vyššie', onClick: () => move(item.key, -1) }] : []),
            ...(index < items.length - 1
              ? [{ text: 'Posunúť nižšie', onClick: () => move(item.key, 1) }]
              : []),
            ...(item.supersetId
              ? [{ text: 'Zrušiť superséria', onClick: () => leaveSuperset(item.key) }]
              : index < items.length - 1
                ? [{ text: 'Superséria s ďalším cvikom', onClick: () => joinNext(index) }]
                : []),
            { text: 'Vymeniť cvik', onClick: () => openPicker({ mode: 'swap', key: item.key }) },
            {
              text: 'Odobrať',
              color: 'red',
              onClick: () => setItems((cur) => cur.filter((i) => i.key !== item.key)),
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  /** Puts this item and the next one into one superset. */
  function joinNext(index: number) {
    setItems((cur) => {
      const next = [...cur]
      const id = next[index + 1].supersetId ?? next[index].supersetId ?? newSupersetId()
      next[index] = { ...next[index], supersetId: id }
      next[index + 1] = { ...next[index + 1], supersetId: id }
      return next
    })
  }

  function leaveSuperset(key: number) {
    setItems((cur) => {
      const next = cur.map((i) => (i.key === key ? { ...i, supersetId: undefined } : i))
      // A superset needs at least two exercises.
      for (const id of new Set(next.map((i) => i.supersetId).filter(Boolean))) {
        if (next.filter((i) => i.supersetId === id).length < 2) {
          for (const [n, i] of next.entries())
            if (i.supersetId === id) next[n] = { ...i, supersetId: undefined }
        }
      }
      return next
    })
  }

  async function save() {
    const out: TemplateItem[] = []
    for (const item of items) {
      const sets = []
      for (const [n, r] of item.rows.entries()) {
        const weight = r.weight.trim() === '' ? null : parseWeight(r.weight)
        const range = parseRepsRange(r.reps)
        if (r.weight.trim() !== '' && weight === null) {
          setInvalid(`${item.key}-${n}-w`)
          vibrate(30)
          return
        }
        if (range === null) {
          setInvalid(`${item.key}-${n}-r`)
          vibrate(30)
          return
        }
        sets.push({ weight, ...range })
      }
      if (sets.length > 0)
        out.push({
          exerciseId: item.exerciseId,
          sets,
          ...(item.note.trim() ? { note: item.note.trim() } : {}),
          ...(item.supersetId ? { supersetId: item.supersetId } : {}),
        })
    }
    vibrate(20)
    await saveTemplate({
      id: target.kind === 'edit' ? target.template.id : undefined,
      name: finalName,
      items: out,
    })
    f7.popup.close('.template-editor')
  }

  const pickerTitle =
    pickerConfig.mode === 'swap'
      ? 'Vymeniť cvik'
      : pickerConfig.patternId
        ? patternById(pickerConfig.patternId).name
        : 'Pridať cviky'

  return (
    <Page className="template-editor-page">
      <Navbar>
        <NavLeft>
          <Link popupClose>Zrušiť</Link>
        </NavLeft>
        <NavTitle>{target.kind === 'edit' ? 'Upraviť tréning' : 'Nový tréning'}</NavTitle>
        <NavRight className={`nav-primary${canSave ? '' : ' is-disabled'}`}>
          <Link onClick={() => void save()} className={canSave ? '' : 'disabled'}>
            <strong>Uložiť</strong>
          </Link>
        </NavRight>
      </Navbar>

      <List strong inset className="template-name">
        <li>
          <input
            className="template-name-input"
            type="text"
            placeholder="Názov tréningu (napr. Fitko A)"
            value={shownName}
            enterKeyHint="done"
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
        </li>
      </List>

      {items.length > 0 && (
        <div className="editor-patterns" aria-label={`Pohybové vzory: ${covered.size} z 9`}>
          <span className="focus-patterns">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => (
              <span key={id} className={covered.has(id as PatternId) ? 'is-done' : ''} />
            ))}
          </span>
          Vzory {covered.size}/9 · {items.length}{' '}
          {items.length === 1 ? 'cvik' : items.length < 5 ? 'cviky' : 'cvikov'}
        </div>
      )}

      {items.map((item, index) => {
        const ex = exercises?.get(item.exerciseId)
        const last = lasts?.get(item.exerciseId)
        return (
          <List
            strong
            inset
            className={`exercise-card${item.supersetId ? ' in-superset' : ''}${
              item.supersetId && items[index + 1]?.supersetId === item.supersetId
                ? ' superset-joined'
                : ''
            }`}
            key={item.key}
          >
            <li className="exercise-card-header">
              <div className="exercise-card-title">
                {item.supersetId && (
                  <div className="superset-label">{supersetLetter(items, index)} · Superséria</div>
                )}
                <div className="exercise-name">{ex?.name ?? 'Neznámy cvik'}</div>
                <div className="exercise-last">{formatLastTime(last)}</div>
              </div>
              <a
                className="link icon-only exercise-menu"
                onClick={() => itemMenu(item, index)}
                aria-label="Menu cviku"
              >
                <Glyph name="more" size={20} />
              </a>
            </li>
            {item.rows.map((row, n) => {
              const lastSet = last?.sets[Math.min(n, (last?.sets.length ?? 1) - 1)]
              return (
                <li key={n} className="swipeout set-row is-plan">
                  <div className="swipeout-content set-row-content set-row-plan">
                    <span className="set-number">{n + 1}</span>
                    <label
                      className={`set-field${invalid === `${item.key}-${n}-w` ? ' is-invalid' : ''}`}
                    >
                      <input
                        className="set-input"
                        type="text"
                        inputMode="decimal"
                        enterKeyHint="done"
                        autoComplete="off"
                        aria-label="Váha v kg"
                        placeholder={lastSet ? formatWeight(lastSet.weight) : '–'}
                        value={row.weight}
                        onChange={(e) =>
                          updateItem(item.key, (it) => ({
                            ...it,
                            rows: it.rows.map((r, j) =>
                              j === n ? { ...r, weight: e.target.value } : r,
                            ),
                          }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                      />
                      <span className="set-unit">kg</span>
                    </label>
                    <label
                      className={`set-field${invalid === `${item.key}-${n}-r` ? ' is-invalid' : ''}`}
                    >
                      <input
                        className="set-input"
                        type="text"
                        inputMode="text"
                        enterKeyHint="done"
                        autoComplete="off"
                        aria-label="Opakovania alebo rozsah, napr. 6–8"
                        placeholder="napr. 6–8"
                        value={row.reps}
                        onChange={(e) =>
                          updateItem(item.key, (it) => ({
                            ...it,
                            rows: it.rows.map((r, j) =>
                              j === n ? { ...r, reps: e.target.value } : r,
                            ),
                          }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                      />
                    </label>
                  </div>
                  <div className="swipeout-actions-right">
                    <a
                      className="swipeout-close color-red"
                      onClick={() =>
                        updateItem(item.key, (it) => ({
                          ...it,
                          rows: it.rows.filter((_, j) => j !== n),
                        }))
                      }
                    >
                      Zmazať
                    </a>
                  </div>
                </li>
              )
            })}
            <li className="exercise-card-actions">
              <a
                className="link add-set"
                onClick={() =>
                  updateItem(item.key, (it) => ({
                    ...it,
                    rows: [...it.rows, { ...(it.rows.at(-1) ?? { weight: '', reps: '' }) }],
                  }))
                }
              >
                + Séria
                <Haptic />
              </a>
              <input
                className="note-input"
                type="text"
                placeholder="Technika (napr. dorovnanie)"
                value={item.note}
                enterKeyHint="done"
                onChange={(e) => updateItem(item.key, (it) => ({ ...it, note: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
            </li>
          </List>
        )
      })}

      <div className="block training-actions">
        <Button large tonal onClick={() => openPicker({ mode: 'add' })}>
          Pridať cviky
          <Haptic />
        </Button>
        {items.length > 0 && (
          <p className="editor-hint">
            Prázdna váha = použije sa váha z minulého tréningu. Série sa dajú zmazať potiahnutím
            doľava.
          </p>
        )}
      </div>

      <ExercisePicker
        opened={picker !== null}
        title={pickerTitle}
        patternId={pickerConfig.mode === 'add' ? pickerConfig.patternId : undefined}
        usedIds={new Set(items.map((i) => i.exerciseId))}
        multiple={pickerConfig.mode === 'add'}
        onSelect={(picked) => void handlePicked(picked)}
        onClose={() => setPicker(null)}
      />
    </Page>
  )
}

function newSupersetId(): string {
  return crypto.randomUUID()
}

/** "A1", "A2", "B1"… – letter by superset order, number by position inside it. */
function supersetLetter(items: Array<{ supersetId?: string }>, index: number): string {
  const ids: string[] = []
  for (const i of items) if (i.supersetId && !ids.includes(i.supersetId)) ids.push(i.supersetId)
  const id = items[index].supersetId!
  const pos = items.slice(0, index + 1).filter((i) => i.supersetId === id).length
  return `${String.fromCharCode(65 + ids.indexOf(id))}${pos}`
}
