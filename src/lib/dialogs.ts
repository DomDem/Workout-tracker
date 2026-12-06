import { f7 } from 'framework7-react'

/** Framework7 dialogs and action sheets render HTML – escape any user/data text. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)
}

/** Exercise menu: Vymeniť cvik / Odobrať z tréningu. */
export function openExerciseMenu(name: string, onSwap: () => void, onRemove: () => void) {
  f7.actions
    .create({
      buttons: [
        [
          { text: escapeHtml(name), label: true },
          { text: 'Vymeniť cvik', onClick: onSwap },
          { text: 'Odobrať z tréningu', color: 'red', onClick: onRemove },
        ],
        [{ text: 'Zrušiť', strong: true }],
      ],
    })
    .open()
}
