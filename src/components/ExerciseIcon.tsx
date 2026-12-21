import { EXERCISE_ART } from '../art/exercises'
import { PATTERN_ART } from '../art/patterns'
import PixelArt from '../art/PixelArt'
import type { Exercise } from '../db/types'

/** Pixel-art image of an exercise; falls back to its movement pattern's image. */
export default function ExerciseIcon({
  exercise,
  size = 40,
  slot,
}: {
  exercise: Pick<Exercise, 'icon' | 'patternId'> | undefined
  size?: number
  /** Framework7 ListItem slot (e.g. "media"). */
  slot?: string
}) {
  if (!exercise)
    return <span className="exercise-icon" slot={slot} style={{ width: size, height: size }} />
  const rows = (exercise.icon && EXERCISE_ART[exercise.icon]) || PATTERN_ART[exercise.patternId]
  return (
    <span className="exercise-icon" slot={slot}>
      <PixelArt rows={rows} size={size} />
    </span>
  )
}
