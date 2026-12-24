import { f7, Button, Icon, Link, List, PageContent, Sheet } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'

import { db } from '../db/db'
import {
  changeExercisePattern,
  createExercise,
  deleteExercise,
  lastUsedMap,
  renameExercise,
  setExerciseUnilateral,
  sortByRecentUse,
} from '../db/exercises'
import { PATTERNS, patternById } from '../db/patterns'
import type { Exercise, PatternId } from '../db/types'
import { escapeHtml } from '../lib/dialogs'
import { vibrate } from '../lib/haptics'
import Haptic from './Haptic'
import OneArmTag from './OneArmTag'

interface Props {
  opened: boolean
  title: string
  /** Only show this pattern (opened from the checklist). */
  patternId?: PatternId
  /** Exercises already in the workout / template (shown, but marked). */
  usedIds: Set<string>
  /** Multi-select: tap toggles, a button adds all selected (like Hevy). */
  multiple?: boolean
  onSelect: (exercises: Exercise[]) => void
  onClose: () => void
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

export default function ExercisePicker(props: Props) {
  const { opened, title, patternId, usedIds, multiple = false, onSelect, onClose } = props
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Exercise[]>([])
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])
  const lastUsed = useLiveQuery(() => lastUsedMap(), [])

  const q = normalize(query)
  const groups = useMemo(() => {
    const visible = (exercises ?? []).filter(
      (e) => (!patternId || e.patternId === patternId) && (!q || normalize(e.name).includes(q)),
    )
    return PATTERNS.filter((p) => !patternId || p.id === patternId)
      .map((p) => ({
        pattern: p,
        items: sortByRecentUse(
          visible.filter((e) => e.patternId === p.id),
          lastUsed ?? new Map(),
        ),
      }))
      .filter((g) => g.items.length > 0)
  }, [exercises, lastUsed, patternId, q])

  const exactMatch = (exercises ?? []).some(
    (e) => normalize(e.name) === q && (!patternId || e.patternId === patternId),
  )
  const canCreate = query.trim() !== '' && !exactMatch

  function select(exercise: Exercise) {
    vibrate()
    if (multiple) {
      setSelected((sel) =>
        sel.some((e) => e.id === exercise.id)
          ? sel.filter((e) => e.id !== exercise.id)
          : [...sel, exercise],
      )
      return
    }
    onSelect([exercise])
    setQuery('')
  }

  function addSelected() {
    vibrate()
    onSelect(selected)
    setSelected([])
    setQuery('')
  }

  function created(exercise: Exercise) {
    setQuery('')
    if (multiple) setSelected((sel) => [...sel, exercise])
    else onSelect([exercise])
  }

  async function create() {
    const name = query.trim()
    vibrate()
    if (patternId) {
      created(await createExercise(name, patternId))
      return
    }
    choosePattern(`Vzor pre „${escapeHtml(name)}“`, async (p) =>
      created(await createExercise(name, p)),
    )
  }

  function rename(e: Exercise) {
    f7.dialog.prompt(
      '',
      'Premenovať cvik',
      (name: string) => void (name.trim() && renameExercise(e.id, name)),
      undefined,
      escapeHtml(e.name),
    )
  }

  function edit(e: Exercise) {
    f7.actions
      .create({
        buttons: [
          [
            { text: escapeHtml(e.name), label: true },
            { text: 'Premenovať', onClick: () => rename(e) },
            {
              text: 'Zmeniť vzor',
              onClick: () =>
                choosePattern('Zmeniť vzor', (p) => void changeExercisePattern(e.id, p)),
            },
            {
              text: e.unilateral ? 'Obojručne (zrušiť „1 ruka“)' : 'Jednou rukou („1 ruka“)',
              onClick: () => void setExerciseUnilateral(e.id, !e.unilateral),
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  async function remove(e: Exercise) {
    if (!(await deleteExercise(e.id))) {
      f7.dialog.alert('Cvik už má históriu, preto sa nedá zmazať.', 'Nedá sa zmazať')
    }
  }

  return (
    <Sheet
      className="picker-sheet"
      opened={opened}
      onSheetClosed={() => {
        setQuery('')
        setSelected([])
        onClose()
      }}
      swipeToClose
      backdrop
      push
    >
      <div className="picker-header">
        <div className="sheet-grabber" />
        <div className="picker-title-row">
          <span className="picker-title">{title}</span>
          <Link
            sheetClose
            iconOnly
            iconF7="xmark"
            className="picker-close glass"
            aria-label="Zavrieť"
          />
        </div>
        <div className="picker-search">
          <Icon f7="search" />
          <input
            type="search"
            placeholder="Hľadať alebo vytvoriť cvik"
            value={query}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {query && (
            <a className="picker-search-clear" onClick={() => setQuery('')} aria-label="Vymazať">
              <Icon f7="xmark_circle_fill" />
            </a>
          )}
        </div>
      </div>

      <PageContent className="picker-content">
        {canCreate && (
          <List strong inset>
            <li>
              <a className="item-link item-content create-exercise" onClick={() => void create()}>
                <div className="item-media">
                  <Icon f7="plus_circle_fill" />
                </div>
                <div className="item-inner">
                  <div className="item-title">Vytvoriť „{query.trim()}“</div>
                </div>
                <Haptic />
              </a>
            </li>
          </List>
        )}

        {groups.map(({ pattern, items }) => (
          <div key={pattern.id}>
            <div className="block-title">{pattern.name}</div>
            <List strong inset dividers>
              {items.map((e) => (
                <li key={e.id} className="swipeout">
                  <div className="swipeout-content">
                    <a
                      className={`item-link item-content${multiple ? ' picker-multi' : ''}`}
                      onClick={() => select(e)}
                    >
                      {multiple && (
                        <div className="item-media">
                          <Icon
                            f7={
                              selected.some((s) => s.id === e.id)
                                ? 'checkmark_alt_circle_fill'
                                : 'circle'
                            }
                            className={`picker-check${selected.some((s) => s.id === e.id) ? ' is-selected' : ''}`}
                          />
                        </div>
                      )}
                      <div className="item-inner">
                        <div className="item-title">
                          {e.name}
                          {e.unilateral && <OneArmTag />}
                        </div>
                        {usedIds.has(e.id) && <div className="item-after">pridaný</div>}
                      </div>
                      <Haptic />
                    </a>
                  </div>
                  <div className="swipeout-actions-right">
                    <a className="swipeout-close color-gray" onClick={() => edit(e)}>
                      Upraviť
                    </a>
                    <a className="swipeout-close color-red" onClick={() => void remove(e)}>
                      Zmazať
                    </a>
                  </div>
                </li>
              ))}
            </List>
          </div>
        ))}

        {exercises && groups.length === 0 && !canCreate && (
          <div className="block picker-empty">
            {patternId
              ? `Zatiaľ žiadny cvik pre vzor ${patternById(patternId).name}.`
              : 'Zatiaľ žiadne cviky.'}
            <br />
            Napíš názov a vytvor ho.
          </div>
        )}
      </PageContent>

      {multiple && selected.length > 0 && (
        <div className="picker-footer">
          <Button large fill onClick={addSelected}>
            {selected.length === 1 ? 'Pridať 1 cvik' : `Pridať cviky (${selected.length})`}
            <Haptic />
          </Button>
        </div>
      )}
    </Sheet>
  )
}

function choosePattern(title: string, onChoose: (p: PatternId) => void) {
  f7.actions
    .create({
      buttons: [
        [
          { text: title, label: true },
          ...PATTERNS.map((p) => ({ text: p.name, onClick: () => onChoose(p.id) })),
        ],
        [{ text: 'Zrušiť', strong: true }],
      ],
    })
    .open()
}
