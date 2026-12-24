import { shareFile } from '../lib/share'
import { backupFileName, createBackup } from './backup'
import { markExported } from './snapshots'

/**
 * Exports all data, photos included, as a JSON file. On iPhone this opens the share sheet
 * (save to Files / iCloud, AirDrop, send to yourself); elsewhere it downloads the file.
 * Returns false if the user cancelled the share sheet.
 */
export async function exportBackupFile(): Promise<boolean> {
  const backup = await createBackup(undefined, { photos: true })
  const file = new File([JSON.stringify(backup, null, 2)], backupFileName(), {
    type: 'application/json',
  })
  const shared = await shareFile(file)
  if (shared) markExported()
  return shared
}
