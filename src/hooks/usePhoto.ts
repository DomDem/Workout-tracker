import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '../db/db'
import { toDataUrl } from '../db/photos'

/**
 * The workout's photo as a data URL, or null (none / still loading).
 * A data URL needs no revoking, unlike an object URL.
 */
export function usePhotoUrl(workoutId: string | null | undefined): string | null {
  return (
    useLiveQuery(async () => {
      const photo = workoutId ? await db.photos.get(workoutId) : undefined
      return photo ? toDataUrl(photo.type, photo.data) : null
    }, [workoutId]) ?? null
  )
}
