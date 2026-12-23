import { backupFileName, createBackup } from './backup'
import { markExported } from './snapshots'

/**
 * Exports all data, photos included, as a JSON file. On iPhone this opens the share sheet
 * (save to Files / iCloud, AirDrop, send to yourself); elsewhere it downloads the file.
 * Returns false if the user cancelled the share sheet.
 */
export async function exportBackupFile(): Promise<boolean> {
  const backup = await createBackup(undefined, { photos: true })
  const name = backupFileName()
  const file = new File([JSON.stringify(backup, null, 2)], name, { type: 'application/json' })

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      markExported()
      return true
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return false
      throw err
    }
  }

  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  markExported()
  return true
}
