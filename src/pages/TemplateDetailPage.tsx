import { f7, Button, Link, Navbar, NavRight, Page } from 'framework7-react'
import { useLiveQuery } from 'dexie-react-hooks'

import Glyph from '../components/Glyph'
import Haptic from '../components/Haptic'
import OneArmTag from '../components/OneArmTag'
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
            <Link iconOnly aria-label="Menu tréningu" onClick={() => menu(t)}>
              <Glyph name="more" size={20} />
            </Link>
          </NavRight>
        )}
      </Navbar>

      {t && (
        <>
          <div className="detail-header">
            <div className="detail-title">{t.name}</div>
            <div className="detail-meta">
              {plural(t.items.length, 'cvik', 'cviky', 'cvikov')} ·{' '}
              {plural(sets, 'séria', 'série', 'sérií')} · Vzory {patterns.size}/9
            </div>
          </div>

          <div className="plan">
            <div className="plan-head">
              <span>#</span>
              <span>Cvik</span>
              <span>Série</span>
            </div>
            {numbered(groupItems(t.items)).map(({ items, start }, g, groups) => (
              <div key={g} className={items.length > 1 ? 'plan-superset' : undefined}>
                {items.length > 1 && (
                  <div className="plan-superset-label">
                    Superséria{' '}
                    {String.fromCharCode(
                      65 + groups.slice(0, g).filter((x) => x.items.length > 1).length,
                    )}
                  </div>
                )}
                {items.map((item, n) => {
                  const ex = data?.exercises.get(item.exerciseId)
                  const sub = describeItem(item)
                  return (
                    <div key={n} className="plan-row">
                      <span className="plan-num">{start + n}</span>
                      <div className="plan-text">
                        <div className="plan-name">
                          {ex?.name ?? 'Neznámy cvik'}
                          {ex?.unilateral && <OneArmTag />}
                        </div>
                        {sub && <div className="plan-sub">{sub}</div>}
                      </div>
                      <span className="plan-sets">{item.sets.length}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="template-detail-start">
            <Button large fill disabled={data?.running} onClick={() => void startTemplate(t)}>
              {data?.running ? 'Tréning už prebieha' : 'Spustiť tréning'}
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

/** Groups with the number of their first exercise (exercises are numbered 1…n). */
function numbered(groups: TemplateItem[][]) {
  let next = 1
  return groups.map((items) => {
    const start = next
    next += items.length
    return { items, start }
  })
}

/** "6–8 opak. · 60 kg · dorovnanie" (the set count has its own column). */
function describeItem(item: TemplateItem): string {
  const first = item.sets[0]
  const reps = first ? formatRepsRange(first) : ''
  const parts: string[] = []
  if (reps) parts.push(`${reps} opak.`)
  if (first?.weight) parts.push(`${String(first.weight).replace('.', ',')} kg`)
  if (item.note) parts.push(item.note)
  return parts.join(' · ')
}
