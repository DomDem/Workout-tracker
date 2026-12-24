import { f7 } from 'framework7-react'

import { savePhoto } from '../db/photos'
import { pickPhoto, resizePhoto } from './photo'
import { shareFile } from './share'

/**
 * Take / choose a photo for the workout and store it. Must be called straight from a tap
 * (iOS opens the picker only from a user gesture).
 */
export async function takePhoto(workoutId: string): Promise<void> {
  const file = await pickPhoto()
  if (!file) return
  try {
    await savePhoto(workoutId, await resizePhoto(file))
  } catch (err) {
    console.error(err)
    f7.dialog.alert('Fotku sa nepodarilo uložiť.', 'Fotka')
  }
}

/** Opens the share sheet with the workout's story image (Save Image → Photos, Instagram…). */
export async function shareCard(card: File): Promise<void> {
  try {
    await shareFile(card)
  } catch (err) {
    console.error(err)
    f7.dialog.alert('Obrázok sa nepodarilo zdieľať.', 'Zdieľanie')
  }
}
