import { Icon, List } from 'framework7-react'

import type { Exercise, Template } from '../db/types'
import { formatRelativeDays } from '../lib/dates'
import { plural } from '../lib/plural'
import { startTemplate } from '../lib/startTemplate'
import ExerciseIcon from './ExerciseIcon'
import Haptic from './Haptic'

const MAX_ICONS = 6

/** Compact saved-workout card: name, exercise pictograms, one meta line, ▶ to start. */
export default function TemplateCard({
  template,
  exercises,
  lastUsed,
}: {
  template: Template
  exercises: Map<string, Exercise> | undefined
  lastUsed: string | undefined
}) {
  const sets = template.items.reduce((n, i) => n + i.sets.length, 0)
  const shown = template.items.slice(0, MAX_ICONS)
  const more = template.items.length - shown.length
  return (
    <List strong inset className="template-card">
      <li>
        <a className="template-card-link" href={`/template/${template.id}/`}>
          <div className="template-card-body">
            <div className="template-card-name">{template.name}</div>
            <div className="template-card-icons" aria-hidden="true">
              {shown.map((i, n) => (
                <ExerciseIcon key={n} exercise={exercises?.get(i.exerciseId)} size={26} />
              ))}
              {more > 0 && <span className="template-card-more">+{more}</span>}
            </div>
            <div className="template-card-meta">
              {plural(template.items.length, 'cvik', 'cviky', 'cvikov')} ·{' '}
              {plural(sets, 'séria', 'série', 'sérií')}
              {lastUsed ? ` · ${formatRelativeDays(lastUsed)}` : ''}
            </div>
          </div>
        </a>
        <button
          type="button"
          className="template-play"
          aria-label={`Spustiť ${template.name}`}
          onClick={() => void startTemplate(template)}
        >
          <Icon f7="play_fill" />
          <Haptic />
        </button>
      </li>
    </List>
  )
}
