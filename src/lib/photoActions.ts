import { f7 } from 'framework7-react'

import { deletePhoto, savePhoto } from '../db/photos'
import { pickPhoto, resizePhoto } from './photo'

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

/** Tap on an existing photo: replace or remove it. */
export function openPhotoMenu(workoutId: string): void {
  f7.actions
    .create({
      buttons: [
        [
          { text: 'Nová fotka', onClick: () => void takePhoto(workoutId) },
          {
            text: 'Odstrániť fotku',
            color: 'red',
            onClick: () => void deletePhoto(workoutId),
          },
        ],
        [{ text: 'Zrušiť', strong: true }],
      ],
    })
    .open()
}
