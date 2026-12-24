import { List } from 'framework7-react'

import type { Template } from '../db/types'
import { formatRelativeDays } from '../lib/dates'
import { plural } from '../lib/plural'
import { startTemplate } from '../lib/startTemplate'
import Glyph from './Glyph'
import Haptic from './Haptic'

/** Compact saved-workout card: name, one meta line, ▶ to start. */
export default function TemplateCard({
  template,
  lastUsed,
}: {
  template: Template
  lastUsed: string | undefined
}) {
  return (
    <List strong inset className="template-card">
      <li>
        <a className="template-card-link" href={`/template/${template.id}/`}>
          <div className="template-card-name">{template.name}</div>
          <div className="template-card-meta">
            {plural(template.items.length, 'cvik', 'cviky', 'cvikov')}
            {lastUsed ? ` · ${formatRelativeDays(lastUsed)}` : ''}
          </div>
        </a>
        <button
          type="button"
          className="template-play"
          aria-label={`Spustiť ${template.name}`}
          onClick={() => void startTemplate(template)}
        >
          <Glyph name="play" size={26} />
          <Haptic />
        </button>
      </li>
    </List>
  )
}
