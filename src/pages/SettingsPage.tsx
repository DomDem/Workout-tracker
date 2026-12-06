import { f7, BlockFooter, List, ListItem, Navbar, Page } from 'framework7-react'
import type { Actions } from 'framework7/components/actions'
import { useRef, type ChangeEvent } from 'react'

import { BackupError, countsOf, parseBackup, restoreBackup, type Backup } from '../db/backup'
import { exportBackupFile } from '../db/share'
import { plural } from '../lib/plural'

/** Framework7 dialogs render HTML; texts may contain values from an imported file. */
function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)
}

export default function SettingsPage() {
  const fileInput = useRef<HTMLInputElement>(null)

  async function handleExport() {
    try {
      await exportBackupFile()
    } catch (err) {
      console.error(err)
      f7.dialog.alert('Dáta sa nepodarilo exportovať.', 'Export zlyhal')
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow picking the same file again
    if (!file) return

    let backup: Backup
    try {
      backup = parseBackup(await file.text())
    } catch (err) {
      const message = err instanceof BackupError ? err.message : 'Súbor sa nepodarilo načítať.'
      f7.dialog.alert(escapeHtml(message), 'Import zlyhal')
      return
    }

    const c = countsOf(backup)
    const buttons: Actions.Button[][] = [
      [
        {
          text:
            `Záloha obsahuje ${plural(c.exercises, 'cvik', 'cviky', 'cvikov')}, ` +
            `${plural(c.workouts, 'tréning', 'tréningy', 'tréningov')} a ` +
            `${plural(c.templates, 'uložený tréning', 'uložené tréningy', 'uložených tréningov')}. ` +
            'Všetky aktuálne dáta v appke sa nahradia.',
          label: true,
        },
        { text: 'Nahradiť dáta', color: 'red', onClick: () => void doImport(backup) },
      ],
      [{ text: 'Zrušiť', strong: true }],
    ]
    f7.actions.create({ buttons }).open()
  }

  async function doImport(backup: Backup) {
    try {
      await restoreBackup(backup)
      f7.dialog.alert('Dáta boli nahradené zo zálohy.', 'Import hotový')
    } catch (err) {
      console.error(err)
      f7.dialog.alert('Import zlyhal, pôvodné dáta zostali nezmenené.', 'Import zlyhal')
    }
  }

  return (
    <Page>
      <Navbar title="Nastavenia" backLink="Tréning" />
      <List strong inset dividers>
        <ListItem link="#" title="Exportovať dáta" onClick={handleExport} />
        <ListItem link="#" title="Importovať dáta" onClick={() => fileInput.current?.click()} />
      </List>
      <BlockFooter>
        Export uloží všetky cviky, tréningy a uložené tréningy do JSON súboru. Import ho načíta späť
        a nahradí aktuálne dáta.
      </BlockFooter>
      <BlockFooter>
        Verzia {__APP_VERSION__} ({__APP_COMMIT__})
      </BlockFooter>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleFile}
      />
    </Page>
  )
}
