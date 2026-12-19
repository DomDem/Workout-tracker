import { useSyncExternalStore } from 'react'

import type { EditorTarget } from '../components/TemplateEditor'

// One template editor for the whole app (opened from Tréning, after a workout, or from História).
let current: EditorTarget | null = null
const listeners = new Set<() => void>()

export function openTemplateEditor(target: EditorTarget): void {
  current = target
  listeners.forEach((l) => l())
}

export function closeTemplateEditor(): void {
  current = null
  listeners.forEach((l) => l())
}

export function useTemplateEditorTarget(): EditorTarget | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
