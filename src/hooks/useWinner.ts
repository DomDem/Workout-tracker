import { useSyncExternalStore } from 'react'

// Workout id whose winner screen is showing (one at a time).
let current: string | null = null
const listeners = new Set<() => void>()

export function showWinner(workoutId: string): void {
  current = workoutId
  listeners.forEach((l) => l())
}

export function closeWinner(): void {
  current = null
  listeners.forEach((l) => l())
}

export function useWinnerWorkoutId(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
