import {
  f7,
  BlockFooter,
  BlockTitle,
  Button,
  List,
  ListItem,
  Navbar,
  Page,
  Segmented,
} from 'framework7-react'
import type { Actions } from 'framework7/components/actions'
import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState, type ChangeEvent } from 'react'

import {
  BackupError,
  countsOf,
  createBackup,
  parseBackup,
  restoreBackup,
  type Backup,
} from '../db/backup'
import { exportBackupFile } from '../db/share'
import {
  lastExportAt,
  listSnapshots,
  restoreSnapshot,
  saveSnapshot,
  type Snapshot,
} from '../db/snapshots'
import { setAppearance, useAppearance, type DarkStyle, type ThemeMode } from '../lib/appearance'
import { formatDayLabel } from '../lib/dates'
import { escapeHtml } from '../lib/dialogs'
import { plural } from '../lib/plural'

const REASONS: Record<Snapshot['reason'], string> = {
  daily: 'denná',
  update: 'po aktualizácii',
  'before-upgrade': 'pred aktualizáciou dát',
  'before-import': 'pred importom',
  'before-restore': 'pred obnovením',
}

function relativeDays(iso: string | null): string {
  if (!iso) return 'ešte nikdy'
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86400000)
  if (days <= 0) return 'dnes'
  if (days === 1) return 'včera'
  return `pred ${plural(days, 'dňom', 'dňami', 'dňami').replace(/^1 dňom$/, 'dňom')}`
}

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })
}

export default function SettingsPage() {
  const fileInput = useRef<HTMLInputElement>(null)
  const appearance = useAppearance()
  const [exportedAt, setExportedAt] = useState(lastExportAt)
  const snapshots = useLiveQuery(() => listSnapshots(), [])

  async function handleExport() {
    try {
      await exportBackupFile()
      setExportedAt(lastExportAt())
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
      await saveSnapshot('before-import', await createBackup(), __APP_VERSION__)
      await restoreBackup(backup)
      f7.dialog.alert('Dáta boli nahradené zo zálohy.', 'Import hotový')
    } catch (err) {
      console.error(err)
      f7.dialog.alert('Import zlyhal, pôvodné dáta zostali nezmenené.', 'Import zlyhal')
    }
  }

  function askRestore(snap: Snapshot) {
    const c = snap.counts
    f7.actions
      .create({
        buttons: [
          [
            {
              text:
                `Obnoviť zálohu z ${formatDayLabel(snap.createdAt)} ${timeOf(snap.createdAt)}? ` +
                `${plural(c.workouts, 'tréning', 'tréningy', 'tréningov')}, ` +
                `${plural(c.templates, 'uložený tréning', 'uložené tréningy', 'uložených tréningov')}. ` +
                'Aktuálne dáta sa najprv tiež zálohujú.',
              label: true,
            },
            {
              text: 'Obnoviť',
              color: 'red',
              onClick: async () => {
                try {
                  await restoreSnapshot(snap.id!, __APP_VERSION__)
                  f7.dialog.alert('Dáta boli obnovené zo zálohy.', 'Hotovo')
                } catch (err) {
                  console.error(err)
                  f7.dialog.alert('Obnovenie zlyhalo, dáta zostali nezmenené.', 'Chyba')
                }
              },
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  return (
    <Page>
      <Navbar title="Nastavenia" backLink="Tréning" />

      <BlockTitle>Vzhľad</BlockTitle>
      <div className="block settings-segmented">
        <Segmented strong round>
          {(
            [
              ['auto', 'Automaticky'],
              ['light', 'Svetlý'],
              ['dark', 'Tmavý'],
            ] as Array<[ThemeMode, string]>
          ).map(([mode, label]) => (
            <Button
              key={mode}
              active={appearance.mode === mode}
              onClick={() => setAppearance({ mode })}
            >
              {label}
            </Button>
          ))}
        </Segmented>
      </div>
      {appearance.mode !== 'light' && (
        <>
          <BlockTitle>Tmavý režim</BlockTitle>
          <div className="block settings-segmented">
            <Segmented strong round>
              {(
                [
                  ['navy', 'Tmavomodrý'],
                  ['black', 'Čierny'],
                ] as Array<[DarkStyle, string]>
              ).map(([darkStyle, label]) => (
                <Button
                  key={darkStyle}
                  active={appearance.darkStyle === darkStyle}
                  onClick={() => setAppearance({ darkStyle })}
                >
                  {label}
                </Button>
              ))}
            </Segmented>
          </div>
        </>
      )}

      <BlockTitle>Záloha</BlockTitle>
      <List strong inset dividers>
        <ListItem
          link="#"
          title="Exportovať dáta"
          after={relativeDays(exportedAt)}
          onClick={handleExport}
        />
        <ListItem link="#" title="Importovať dáta" onClick={() => fileInput.current?.click()} />
      </List>
      <BlockFooter>
        Export uloží všetko do súboru – ulož ho do Súborov alebo iCloudu. To je jediná záloha, ktorá
        prežije aj odstránenie appky z plochy. Import ho načíta späť a nahradí aktuálne dáta.
      </BlockFooter>

      <BlockTitle>Automatické zálohy v telefóne</BlockTitle>
      {snapshots && snapshots.length > 0 ? (
        <List strong inset dividers>
          {snapshots.map((snap) => (
            <ListItem
              key={snap.id}
              link="#"
              title={`${formatDayLabel(snap.createdAt)} ${timeOf(snap.createdAt)}`}
              after={plural(snap.counts.workouts, 'tréning', 'tréningy', 'tréningov')}
              footer={`${REASONS[snap.reason]} · verzia ${snap.appVersion}`}
              onClick={() => askRestore(snap)}
            />
          ))}
        </List>
      ) : (
        <BlockFooter>Zatiaľ žiadne – prvá vznikne po prvom tréningu.</BlockFooter>
      )}
      <BlockFooter>
        Appka si každý deň, pri každej aktualizácii a pred importom sama uloží kópiu dát (posledných
        10). Aktualizácia appky dáta nemaže – tieto kópie sú poistka, keby sa niečo pokazilo.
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
