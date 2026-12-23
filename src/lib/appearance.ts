import { f7 } from 'framework7-react'
import { useSyncExternalStore } from 'react'

import { previewTheme } from './devicePreview'

export type ThemeMode = 'auto' | 'light' | 'dark'

export interface Appearance {
  mode: ThemeMode
}

const KEY = 'workout-tracker:appearance'
const DEFAULT: Appearance = { mode: 'auto' }

/** Page backgrounds (status bar colour): Betón / Železo. */
const BG_LIGHT = '#e8e7e2'
const BG_DARK = '#0d0d0c'

function load(): Appearance {
  let stored = DEFAULT
  try {
    // Older versions also stored `darkStyle` (navy/black) – ignored since 0.9.0.
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Appearance>
    if (saved.mode === 'auto' || saved.mode === 'light' || saved.mode === 'dark')
      stored = { mode: saved.mode }
  } catch {
    // keep defaults
  }
  const forced = previewTheme()
  return forced ? { ...stored, mode: forced } : stored
}

let current = load()
const listeners = new Set<() => void>()

/** Value for Framework7's `darkMode` app parameter. */
export function initialDarkMode(): boolean | 'auto' {
  return current.mode === 'auto' ? 'auto' : current.mode === 'dark'
}

/** Applies the appearance to the document (call once Framework7 is ready, and on change). */
export function applyAppearance(a: Appearance = current): void {
  try {
    f7.setDarkMode(a.mode === 'auto' ? 'auto' : a.mode === 'dark')
  } catch {
    // Framework7 not ready yet – initialDarkMode() covers the first render.
  }
  updateThemeColor()
}

/** Status bar colour follows the page background. */
export function updateThemeColor(): void {
  const dark = document.documentElement.classList.contains('dark')
  const color = dark ? BG_DARK : BG_LIGHT
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', color)
    m.removeAttribute('media')
  })
}

export function setAppearance(patch: Partial<Appearance>): void {
  current = { ...current, ...patch }
  localStorage.setItem(KEY, JSON.stringify(current))
  applyAppearance(current)
  listeners.forEach((l) => l())
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
