import { f7 } from 'framework7-react'

import { db } from '../db/db'
import { deletePhoto, savePhoto } from '../db/photos'
import { pickPhoto, resizePhoto } from './photo'
import { fileDate, shareFile } from './share'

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

/**
 * Tap on an existing photo: save it to Photos, replace or remove it.
 * The file is read before the sheet opens, so "Uložiť fotku" shares right from the tap.
 */
export async function openPhotoMenu(workoutId: string): Promise<void> {
  const [photo, workout] = await Promise.all([db.photos.get(workoutId), db.workouts.get(workoutId)])
  const file = photo
    ? new File([photo.data], `trening-${fileDate(workout?.date ?? photo.createdAt)}.jpg`, {
        type: photo.type,
      })
    : null
  f7.actions
    .create({
      buttons: [
        [
          ...(file
            ? [
                {
                  text: 'Uložiť fotku',
                  onClick: () =>
                    void shareFile(file).catch((err) => {
                      console.error(err)
                      f7.dialog.alert('Fotku sa nepodarilo uložiť.', 'Fotka')
                    }),
                },
              ]
            : []),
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

/** Opens the share sheet with the workout's story image (Save Image → Photos, Instagram…). */
export async function shareCard(card: File): Promise<void> {
  try {
    await shareFile(card)
  } catch (err) {
    console.error(err)
    f7.dialog.alert('Obrázok sa nepodarilo zdieľať.', 'Zdieľanie')
  }
}
