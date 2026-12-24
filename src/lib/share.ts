/**
 * Hands a file to the iOS share sheet (Save Image, Save to Files, AirDrop…); where files
 * can't be shared it downloads the file instead. Call it straight from a tap: iOS shares
 * only from a user gesture, so prepare the file beforehand.
 * Returns false if the user closed the share sheet.
 */
export async function shareFile(file: File): Promise<boolean> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return false
      throw err
    }
  }

  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

/** "2026-12-24" in local time, for file names. */
export function fileDate(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
