import { useSyncExternalStore } from 'react'

// "+ Nový tréning" starts in the exercise list; the editor opens only after picking.
let open = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function startNewTemplate(): void {
  open = true
  emit()
}

export function closeNewTemplate(): void {
  open = false
  emit()
}

export function useNewTemplateOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => open,
  )
}
