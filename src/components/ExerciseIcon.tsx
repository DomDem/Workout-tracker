import { exerciseImage } from '../art/exerciseImages'
import { PATTERN_ART } from '../art/patterns'
import PixelArt from '../art/PixelArt'
import type { Exercise } from '../db/types'

/** Thumbnail of an exercise's drawing; custom exercises fall back to their pattern's pixel art. */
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
  const image = exerciseImage(exercise.icon)
  if (image)
    return (
      <span className="exercise-icon has-image" slot={slot}>
        <img src={image.thumb} width={size} height={size} alt="" decoding="async" />
      </span>
    )
  return (
    <span className="exercise-icon" slot={slot}>
      <PixelArt rows={PATTERN_ART[exercise.patternId]} size={size} />
    </span>
  )
}
