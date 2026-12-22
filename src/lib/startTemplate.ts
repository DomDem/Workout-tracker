import { f7 } from 'framework7-react'

import { startFromTemplate } from '../db/templates'
import type { Template } from '../db/types'
import { saveDrafts } from '../hooks/useDrafts'
import { vibrate } from './haptics'

/** One tap: start a saved workout and show it on the Tréning tab. */
export async function startTemplate(t: Template): Promise<void> {
  vibrate(20)
  const { workout, drafts } = await startFromTemplate(t)
  saveDrafts(workout.id, drafts)
  const view = f7.views.get('#view-training')
  if (view && view.router.currentRoute.path !== '/') view.router.back('/', { force: true })
}
