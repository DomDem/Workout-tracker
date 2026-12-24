import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '../db/db'
import { toDataUrl } from '../db/photos'
import type { ShareCardData } from '../lib/shareCard'

/** What the workout's story picture shows; undefined while loading. */
export function useShareData(workoutId: string | null | undefined): ShareCardData | undefined {
  return useLiveQuery(async () => {
    if (!workoutId) return undefined
    const [workout, photo] = await Promise.all([
      db.workouts.get(workoutId),
      db.photos.get(workoutId),
    ])
    if (!workout) return undefined
    const template = workout.templateId ? await db.templates.get(workout.templateId) : undefined
    return {
      title: template?.name ?? 'Tréning',
      date: workout.date,
      finishedAt: workout.finishedAt,
      photo: photo ? toDataUrl(photo.type, photo.data) : null,
    }
  }, [workoutId])
}
