import { useSyncExternalStore } from 'react'

// One full-screen photo viewer for the app (History detail, workout summary).
let current: string | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function openPhotoViewer(workoutId: string): void {
  current = workoutId
  emit()
}

export function closePhotoViewer(): void {
  current = null
  emit()
}

export function usePhotoViewerId(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
