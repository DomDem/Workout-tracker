import { f7, Button, Icon } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import { db } from '../db/db'
import { exportBackupFile } from '../db/share'
import { backupReminderDue, snoozeBackupReminder } from '../db/snapshots'

/** Gentle card on the Tréning screen when finished workouts aren't in any exported file yet. */
export default function BackupReminder() {
  const range = useLiveQuery(async () => {
    const done = (await db.workouts.toArray()).flatMap((w) => (w.finishedAt ? [w.finishedAt] : []))
    done.sort()
    return { first: done[0], last: done.at(-1) }
  }, [])
  const [hidden, setHidden] = useState(false)
  const [now] = useState(() => Date.now())
  if (hidden || !range || !backupReminderDue(range.first, range.last, now)) return null

  return (
    <div className="backup-reminder glass">
      <Icon f7="tray_arrow_down_fill" />
      <div className="backup-reminder-text">
        <strong>Zálohuj si tréningy</strong>
        <span>Ulož súbor do iCloudu – pre istotu.</span>
      </div>
      <Button
        small
        round
        tonal
        onClick={async () => {
          try {
            if (await exportBackupFile()) setHidden(true)
          } catch {
            f7.dialog.alert('Dáta sa nepodarilo exportovať.', 'Export zlyhal')
          }
        }}
      >
        Zálohovať
      </Button>
      <a
        className="link backup-reminder-close"
        aria-label="Neskôr"
        onClick={() => {
          snoozeBackupReminder()
          setHidden(true)
        }}
      >
        <Icon f7="xmark" />
      </a>
    </div>
  )
}
