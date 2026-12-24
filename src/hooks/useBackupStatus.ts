import { useEffect, useSyncExternalStore, useState } from 'react'

import { EXPORTED_EVENT, lastExportAt } from '../db/snapshots'

function subscribe(onChange: () => void) {
  window.addEventListener(EXPORTED_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EXPORTED_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** ISO time of the last exported backup file (updates right after an export). */
export function useLastExport(): string | null {
  return useSyncExternalStore(subscribe, lastExportAt, () => null)
}

/** Whether the browser promised not to evict the app's data (null = unknown / checking). */
export function usePersistedStorage(): boolean | null {
  const [persisted, setPersisted] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    navigator.storage
      ?.persisted?.()
      .then((p) => live && setPersisted(p))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return persisted
}
