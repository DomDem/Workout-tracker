/** Longest side of a stored photo, px. Sharp on an iPhone screen, ~200 kB as JPEG. */
const MAX_SIDE = 1280
const QUALITY = 0.82

/**
 * Shrinks a photo from the camera / library to a JPEG for storage.
 * Loading it through <img> applies the EXIF orientation, so portraits stay upright.
 */
export async function resizePhoto(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Photo could not be encoded'))),
        'image/jpeg',
        QUALITY,
      ),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Opens the iOS picker (Take Photo / Photo Library) and resolves with the chosen file. */
export function pickPhoto(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.style.cssText = 'position:fixed;left:-9999px;opacity:0'
    const done = (file: File | null) => {
      input.remove()
      resolve(file)
    }
    input.addEventListener('change', () => done(input.files?.[0] ?? null), { once: true })
    input.addEventListener('cancel', () => done(null), { once: true })
    // In the DOM so iOS keeps it alive while the picker is open.
    document.body.append(input)
    input.click()
  })
}
