import { f7, Button } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'

import { summarize } from '../db/achievements'
import { db } from '../db/db'
import { exportBackupFile } from '../db/share'
import { backupAfterWorkoutDue, lastExportAt } from '../db/snapshots'
import { itemsFromWorkout } from '../db/templates'
import { usePhotoUrl } from '../hooks/usePhoto'
import { useShareCard } from '../hooks/useShareCard'
import { closeWinner, useWinnerWorkoutId } from '../hooks/useWinner'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { formatDayLabel, formatRelativeDays, formatTimeRange } from '../lib/dates'
import { formatSets, formatSetShort } from '../lib/format'
import { openPhotoMenu, takePhoto } from '../lib/photoActions'
import { plural } from '../lib/plural'
import Glyph from './Glyph'
import Haptic from './Haptic'
import OneArmTag from './OneArmTag'
import SharePreview from './SharePreview'

/**
 * Full-screen summary after finishing a workout: optional photo in the top half,
 * when it ran, counts, new personal records and what was done.
 */
export default function WinnerScreen() {
  const id = useWinnerWorkoutId()
  const data = useLiveQuery(async () => {
    if (!id) return undefined
    const [workout, all, exercises] = await Promise.all([
      db.workouts.get(id),
      db.workouts.toArray(),
      db.exercises.toArray(),
    ])
    if (!workout) return undefined
    return {
      workout,
      summary: summarize(workout, all),
      exercises: new Map(exercises.map((e) => [e.id, e])),
      template: workout.templateId ? await db.templates.get(workout.templateId) : undefined,
    }
  }, [id])
  const photo = usePhotoUrl(id)
  const card = useShareCard(id)
  const [sharing, setSharing] = useState(false)

  if (!id || !data) return null
  const { workout, summary, exercises, template } = data
  const name = (exerciseId: string) => exercises.get(exerciseId)?.name ?? 'Neznámy cvik'

  return (
    <div className="winner" role="dialog" aria-label="Tréning dokončený">
      <div className={`winner-content${photo ? ' has-photo' : ''}`}>
        {photo ? (
          <button
            type="button"
            className="winner-photo"
            aria-label="Fotka tréningu"
            onClick={() => void openPhotoMenu(workout.id)}
          >
            <img src={photo} alt="" />
          </button>
        ) : (
          <button type="button" className="winner-add-photo" onClick={() => void takePhoto(id)}>
            <Glyph name="camera" size={28} />
            <span>Pridať fotku</span>
          </button>
        )}

        <h1 className="winner-title">Dobrá práca!</h1>
        <div className="winner-subtitle">
          {template?.name ?? 'Tréning'} · {formatDayLabel(workout.date)}
        </div>
        <div className="winner-time">{formatTimeRange(workout.date, workout.finishedAt)}</div>

        <div className="winner-stats">
          <div>
            <strong>{summary.durationMin}</strong>
            <span>min</span>
          </div>
          <div>
            <strong>{summary.exercises}</strong>
            <span>{plural(summary.exercises, 'cvik', 'cviky', 'cvikov').replace(/^\d+ /, '')}</span>
          </div>
          <div>
            <strong>{summary.sets}</strong>
            <span>{plural(summary.sets, 'séria', 'série', 'sérií').replace(/^\d+ /, '')}</span>
          </div>
        </div>

        {summary.records.length > 0 && (
          <div className="winner-section">
            <div className="winner-section-title">Nové rekordy</div>
            {summary.records.map((r) => (
              <div className="winner-record" key={r.exerciseId}>
                <div>
                  <div className="winner-record-name">{name(r.exerciseId)}</div>
                  <div className="winner-record-kind">
                    {r.kind === 'weight' && r.set.weight > 0
                      ? 'Najvyššia váha'
                      : 'Najviac opakovaní'}
                  </div>
                </div>
                <div className="winner-record-value">
                  {formatSetShort(r.set.weight, r.set.reps)}
                </div>
              </div>
            ))}
          </div>
        )}

        {workout.entries.length > 0 && (
          <div className="winner-section">
            <div className="winner-section-title">Cviky</div>
            {workout.entries.map((e, i) => (
              <div className="winner-entry" key={i}>
                <div className="winner-entry-name">
                  {name(e.exerciseId)}
                  {exercises.get(e.exerciseId)?.unilateral && <OneArmTag />}
                </div>
                <div className="winner-entry-sets">{formatSets(e.sets)}</div>
              </div>
            ))}
          </div>
        )}

        <WinnerBackup key={id} />
      </div>

      <div className="winner-actions">
        {!workout.templateId && (
          <Button
            large
            tonal
            onClick={() => {
              closeWinner()
              openTemplateEditor({ kind: 'new', items: itemsFromWorkout(workout) })
            }}
          >
            Uložiť ako tréning
          </Button>
        )}
        <div className="winner-actions-row">
          <Button large tonal className="winner-share" onClick={() => setSharing(true)}>
            <Glyph name="share" size={20} />
            Zdieľať
            <Haptic />
          </Button>
          <Button large fill onClick={closeWinner}>
            Hotovo
            <Haptic />
          </Button>
        </div>
      </div>
      <SharePreview open={sharing} card={card} onClose={() => setSharing(false)} />
    </div>
  )
}

/**
 * One-tap backup offered after a workout when nothing was saved outside the phone
 * for a few days. Whether it shows is decided when the screen opens.
 */
function WinnerBackup() {
  const [exportedAt] = useState(lastExportAt)
  const [due] = useState(() => backupAfterWorkoutDue(exportedAt))
  const [done, setDone] = useState(false)
  if (!due) return null

  if (done)
    return (
      <div className="winner-backup is-done">
        <Glyph name="check" size={20} />
        <div>
          <strong>Zálohované</strong>
        </div>
      </div>
    )

  return (
    <div className="winner-backup">
      <div>
        <strong>Záloha mimo telefónu</strong>
        <span>{exportedAt ? `Posledná ${formatRelativeDays(exportedAt)}` : 'Ešte žiadna'}</span>
      </div>
      <Button
        tonal
        round
        onClick={async () => {
          try {
            if (await exportBackupFile()) setDone(true)
          } catch (err) {
            console.error(err)
            f7.dialog.alert('Dáta sa nepodarilo exportovať.', 'Export zlyhal')
          }
        }}
      >
        Zálohovať
      </Button>
    </div>
  )
}
