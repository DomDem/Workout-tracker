import { f7, Button, Icon, Link, List, Navbar, NavRight, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'

import ExerciseIcon from '../components/ExerciseIcon'
import Haptic from '../components/Haptic'
import { db } from '../db/db'
import { deleteTemplate, duplicateTemplate } from '../db/templates'
import type { PatternId, Template, TemplateItem } from '../db/types'
import { getActiveWorkout } from '../db/workouts'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import { escapeHtml } from '../lib/dialogs'
import { formatRepsRange } from '../lib/format'
import { plural } from '../lib/plural'
import { startTemplate } from '../lib/startTemplate'

/** Read-only overview of a saved workout, with Spustiť at the bottom. */
export default function TemplateDetailPage({ id }: { id: string }) {
  const data = useLiveQuery(async () => {
    const template = await db.templates.get(id)
    const exercises = new Map((await db.exercises.toArray()).map((e) => [e.id, e]))
    const running = Boolean(await getActiveWorkout())
    return { template, exercises, running }
  }, [id])
  const t = data?.template

  function menu(template: Template) {
    f7.actions
      .create({
        buttons: [
          [
            { text: 'Upraviť', onClick: () => openTemplateEditor({ kind: 'edit', template }) },
            { text: 'Duplikovať', onClick: () => void duplicateTemplate(template.id) },
            {
              text: 'Zmazať',
              color: 'red',
              onClick: () =>
                f7.dialog.confirm(
                  `Uložený tréning „${escapeHtml(template.name)}“ sa zmaže. História zostane.`,
                  'Zmazať tréning?',
                  async () => {
                    f7.views.get('#view-training')?.router.back()
                    await deleteTemplate(template.id)
                  },
                ),
            },
          ],
          [{ text: 'Zrušiť', strong: true }],
        ],
      })
      .open()
  }

  const sets = t?.items.reduce((n, i) => n + i.sets.length, 0) ?? 0
  const patterns = new Set<PatternId>()
  t?.items.forEach((i) => {
    const p = data?.exercises.get(i.exerciseId)?.patternId
    if (p) patterns.add(p)
  })

  return (
    <Page className="template-detail">
      <Navbar title={t?.name ?? ''} backLink="Tréning">
        {t && (
          <NavRight>
            <Link iconF7="ellipsis" iconOnly aria-label="Menu tréningu" onClick={() => menu(t)} />
          </NavRight>
        )}
      </Navbar>

      {t && (
        <>
          <div className="detail-header">
            <div className="detail-title">{t.name}</div>
            <div className="detail-meta">
              {plural(t.items.length, 'cvik', 'cviky', 'cvikov')} ·{' '}
              {plural(sets, 'séria', 'série', 'sérií')}
            </div>
            <div className="focus-patterns" aria-label={`Pohybové vzory: ${patterns.size} z 9`}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => (
                <span key={p} className={patterns.has(p as PatternId) ? 'is-done' : ''} />
              ))}
              <em>Vzory {patterns.size}/9</em>
            </div>
          </div>

          {groupItems(t.items).map((group, g) => (
            <List
              strong
              inset
              dividers
              key={g}
              className={`template-detail-group${group.length > 1 ? ' in-superset' : ''}`}
            >
              {group.length > 1 && (
                <li className="template-detail-superset">
                  <span className="superset-label">Superséria</span>
                </li>
              )}
              {group.map((item, n) => {
                const ex = data?.exercises.get(item.exerciseId)
                return (
                  <li key={n} className="template-detail-item">
                    <ExerciseIcon exercise={ex} size={32} />
                    <div className="template-detail-text">
                      <div className="template-detail-name">{ex?.name ?? 'Neznámy cvik'}</div>
                      <div className="template-detail-sets">{describeItem(item)}</div>
                    </div>
                  </li>
                )
              })}
            </List>
          ))}

          <div className="template-detail-start">
            <Button large fill round disabled={data?.running} onClick={() => void startTemplate(t)}>
              <Icon f7="play_fill" /> {data?.running ? 'Tréning už prebieha' : 'Spustiť tréning'}
              <Haptic />
            </Button>
          </div>
        </>
      )}
    </Page>
  )
}

/** Consecutive items with the same supersetId form one group. */
function groupItems(items: TemplateItem[]): TemplateItem[][] {
  const groups: TemplateItem[][] = []
  for (const item of items) {
    const prev = groups.at(-1)
    if (prev && item.supersetId && prev[0].supersetId === item.supersetId) prev.push(item)
    else groups.push([item])
  }
  return groups
}

/** "2 × 6–8 · dorovnanie" / "3 série · 60 kg" */
function describeItem(item: TemplateItem): string {
  const first = item.sets[0]
  const reps = first ? formatRepsRange(first) : ''
  const n = item.sets.length
  const parts = [reps ? `${n} × ${reps}` : plural(n, 'séria', 'série', 'sérií')]
  if (first?.weight) parts.push(`${String(first.weight).replace('.', ',')} kg`)
  if (item.note) parts.push(item.note)
  return parts.join(' · ')
}
