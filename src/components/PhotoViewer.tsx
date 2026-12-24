import { f7 } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { createPortal } from 'react-dom'

import { db } from '../db/db'
import { deletePhoto, toDataUrl } from '../db/photos'
import { closePhotoViewer, usePhotoViewerId } from '../hooks/usePhotoViewer'
import { takePhoto } from '../lib/photoActions'
import { fileDate, shareFile } from '../lib/share'
import Glyph from './Glyph'
import Haptic from './Haptic'

/** Tap on a workout photo: just the photo, full screen, with what you can do with it. */
export default function PhotoViewer() {
  const id = usePhotoViewerId()
  const data = useLiveQuery(async () => {
    if (!id) return null
    const [photo, workout] = await Promise.all([db.photos.get(id), db.workouts.get(id)])
    return photo ? { photo, date: workout?.date ?? photo.createdAt } : null
  }, [id])
  // Ready before the tap, so Uložiť opens the share sheet straight away.
  const file = useMemo(
    () =>
      data
        ? new File([data.photo.data], `trening-${fileDate(data.date)}.jpg`, {
            type: data.photo.type,
          })
        : null,
    [data],
  )

  const src = useMemo(() => (data ? toDataUrl(data.photo.type, data.photo.data) : ''), [data])

  if (!id || !data) return null

  return createPortal(
    <div className="photo-viewer" role="dialog" aria-label="Fotka tréningu">
      <button
        type="button"
        className="photo-viewer-close"
        aria-label="Zavrieť"
        onClick={closePhotoViewer}
      >
        <Glyph name="close" size={20} />
      </button>
      <img className="photo-viewer-image" src={src} alt="" onClick={closePhotoViewer} />
      <div className="photo-viewer-actions">
        <button
          type="button"
          onClick={() =>
            file &&
            void shareFile(file).catch((err) => {
              console.error(err)
              f7.dialog.alert('Fotku sa nepodarilo uložiť.', 'Fotka')
            })
          }
        >
          <Glyph name="share" size={22} />
          <span>Uložiť</span>
          <Haptic />
        </button>
        <button type="button" onClick={() => void takePhoto(id)}>
          <Glyph name="camera" size={22} />
          <span>Nová fotka</span>
        </button>
        <button
          type="button"
          className="is-danger"
          onClick={() =>
            f7.dialog.confirm('Fotka sa z tréningu odstráni.', 'Odstrániť fotku?', async () => {
              await deletePhoto(id)
              closePhotoViewer()
            })
          }
        >
          <Glyph name="trash" size={22} />
          <span>Odstrániť</span>
        </button>
      </div>
    </div>,
    document.body,
  )
}
