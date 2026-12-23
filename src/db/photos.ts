import { db, type WorkoutDatabase } from './db'

/** Stores (or replaces) the photo of a workout. */
export async function savePhoto(
  workoutId: string,
  image: Blob,
  database: WorkoutDatabase = db,
): Promise<void> {
  await database.photos.put({
    workoutId,
    type: image.type || 'image/jpeg',
    data: await image.arrayBuffer(),
    createdAt: new Date().toISOString(),
  })
}

export async function deletePhoto(workoutId: string, database: WorkoutDatabase = db) {
  await database.photos.delete(workoutId)
}

// --- data URLs (backup file) -----------------------------------------------------------------

/** "data:image/jpeg;base64,…" */
export function toDataUrl(type: string, data: ArrayBuffer): string {
  const bytes = new Uint8Array(data)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return `data:${type};base64,${btoa(binary)}`
}

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/

/** Parses an image data URL; null when it is not one. */
export function fromDataUrl(url: string): { type: string; data: ArrayBuffer } | null {
  const m = DATA_URL.exec(url)
  if (!m) return null
  let binary: string
  try {
    binary = atob(m[2])
  } catch {
    return null
  }
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return { type: m[1], data: bytes.buffer }
}
