import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'

import { db } from '../db/db'
import { toDataUrl } from '../db/photos'
import { renderShareCard } from '../lib/shareCard'

/**
 * The workout's story image, rendered ahead of time: the preview shows it and the share
 * button can open the share sheet right from the tap (iOS refuses it after a slow await).
 * Null while rendering.
 */
export function useShareCard(workoutId: string | null | undefined): File | null {
  const data = useLiveQuery(async () => {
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

  // The rendered file remembers which data it was made from, so it's never stale.
  const [card, setCard] = useState<{ from: typeof data; file: File } | null>(null)
  useEffect(() => {
    if (!data) return
    let live = true
    renderShareCard(data)
      .then((file) => live && setCard({ from: data, file }))
      .catch((err) => console.error(err))
    return () => {
      live = false
    }
  }, [data])
  return card && card.from === data ? card.file : null
}
