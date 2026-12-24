import type { Exercise, TemplateItem } from '../db/types'
import { lastPerformance } from '../db/workouts'
import { closeNewTemplate, useNewTemplateOpen } from '../hooks/useNewTemplate'
import { openTemplateEditor } from '../hooks/useTemplateEditor'
import ExercisePicker from './ExercisePicker'

/**
 * Step 1 of a new workout: pick its exercises (several at once). Step 2 is the editor with
 * them already in, sets as last time – one screen at a time, nothing on top of each other.
 */
export default function NewTemplatePicker() {
  const opened = useNewTemplateOpen()

  async function picked(exercises: Exercise[]) {
    closeNewTemplate()
    if (exercises.length === 0) return
    const items: TemplateItem[] = await Promise.all(
      exercises.map(async (e) => {
        const last = await lastPerformance(e.id)
        const sets = last?.sets.length
          ? last.sets.map((s) => ({ weight: null, reps: s.reps }))
          : [0, 1, 2].map(() => ({ weight: null, reps: null }))
        return { exerciseId: e.id, sets }
      }),
    )
    // Let the list slide away before the editor comes up.
    window.setTimeout(() => openTemplateEditor({ kind: 'new', items }), 280)
  }

  return (
    <ExercisePicker
      opened={opened}
      title="Nový tréning · vyber cviky"
      usedIds={new Set()}
      multiple
      onSelect={(e) => void picked(e)}
      onClose={closeNewTemplate}
    />
  )
}
