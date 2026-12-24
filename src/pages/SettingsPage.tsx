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
import Glyph from '../components/Glyph'
import { useLastExport, usePersistedStorage } from '../hooks/useBackupStatus'
import { listSnapshots, restoreSnapshot, saveSnapshot, type Snapshot } from '../db/snapshots'
import { setAppearance, useAppearance, type ThemeMode } from '../lib/appearance'
import { formatDayLabel, formatRelativeDays, formatTime } from '../lib/dates'
import { escapeHtml } from '../lib/dialogs'
import { plural } from '../lib/plural'

const REASONS: Record<Snapshot['reason'], string> = {
  daily: 'denná',
  update: 'po aktualizácii',
  'before-upgrade': 'pred aktualizáciou dát',
  'before-import': 'pred importom',
  'before-restore': 'pred obnovením',
}

/** "dnes 9:12", "včera 18:40", "pred 3 dňami", "ešte nikdy" */
function ago(iso: string | null | undefined): string {
  if (!iso) return 'ešte nikdy'
  const day = formatRelativeDays(iso)
  return day === 'dnes' || day === 'včera' ? `${day} ${formatTime(iso)}` : day
}

/** An off-phone backup older than this is shown as a warning. */
const STALE_EXPORT_DAYS = 7

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })
}

export default function SettingsPage() {
  const fileInput = useRef<HTMLInputElement>(null)
  const appearance = useAppearance()
  const exportedAt = useLastExport()
  const persisted = usePersistedStorage()
  const snapshots = useLiveQuery(() => listSnapshots(), [])
  const [now] = useState(Date.now)
  const exportStale = !exportedAt || now - Date.parse(exportedAt) > STALE_EXPORT_DAYS * 86400000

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
      await saveSnapshot(
        'before-import',
        await createBackup(undefined, { photos: true }),
        __APP_VERSION__,
      )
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
        <Segmented strong>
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

      <BlockTitle>Záloha</BlockTitle>
      <div className="backup-status">
        <div className={`backup-status-row${persisted === false ? ' is-warn' : ''}`}>
          <Glyph name={persisted === false ? 'alert' : 'check'} size={18} />
          <div>
            <strong>Uložené v telefóne</strong>
            <span>
              {persisted === false
                ? 'Bez trvalého úložiska – pridaj appku na plochu'
                : 'Ukladá sa hneď pri každej sérii'}
            </span>
          </div>
        </div>
        <div className="backup-status-row">
          <Glyph name="check" size={18} />
          <div>
            <strong>Automatická kópia v telefóne</strong>
            <span>{snapshots?.[0] ? ago(snapshots[0].createdAt) : 'po prvom tréningu'}</span>
          </div>
        </div>
        <div className={`backup-status-row${exportStale ? ' is-warn' : ''}`}>
          <Glyph name={exportStale ? 'alert' : 'check'} size={18} />
          <div>
            <strong>Záloha mimo telefónu</strong>
            <span>{ago(exportedAt)}</span>
          </div>
        </div>
        <Button large fill={exportStale} tonal={!exportStale} onClick={handleExport}>
          Zálohovať do súboru
        </Button>
      </div>
      <BlockFooter>
        Záloha uloží všetko aj s fotkami do súboru – v ponuke zvoľ Uložiť do Súborov (iCloud). To je
        jediná záloha, ktorá prežije aj odstránenie appky z plochy. Po tréningu ju appka ponúkne
        jedným ťuknutím.
      </BlockFooter>
      <List strong inset dividers>
        <ListItem link="#" title="Importovať dáta" onClick={() => fileInput.current?.click()} />
      </List>
      <BlockFooter>Import načíta súbor zálohy späť a nahradí aktuálne dáta.</BlockFooter>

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
