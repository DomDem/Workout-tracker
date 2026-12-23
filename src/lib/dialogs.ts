import { f7 } from 'framework7-react'

/** Framework7 dialogs and action sheets render HTML – escape any user/data text. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)
}

export interface ExerciseMenuActions {
  note?: string
  onNote: (note: string) => void
  onSwap: () => void
  onRemove: () => void
}

/** Action-sheet group for one exercise: its name, Poznámka / Vymeniť cvik / Odobrať z tréningu. */
export function exerciseMenuGroup(name: string, actions: ExerciseMenuActions) {
  return [
    { text: escapeHtml(name), label: true },
    {
      text: actions.note ? 'Upraviť poznámku' : 'Poznámka',
      onClick: () => editNote(actions),
    },
    { text: 'Vymeniť cvik', onClick: actions.onSwap },
    { text: 'Odobrať z tréningu', color: 'red', onClick: actions.onRemove },
  ]
}

/** Exercise menu on its own (editing a finished workout). */
export function openExerciseMenu(name: string, actions: ExerciseMenuActions) {
  f7.actions
    .create({ buttons: [exerciseMenuGroup(name, actions), [{ text: 'Zrušiť', strong: true }]] })
    .open()
}

/** Short note on an exercise (rings, bands, variant…); empty text removes it. */
function editNote({ note, onNote }: { note?: string; onNote: (note: string) => void }) {
  f7.dialog.prompt(
    'Napr. kruhy, gumy, variant.',
    'Poznámka',
    (text: string) => onNote(text.trim()),
    undefined,
    // Framework7 puts the default value into the input's HTML attribute.
    escapeHtml(note ?? ''),
  )
}
