import { exerciseImage } from '../art/exerciseImages'
import { PATTERN_ART } from '../art/patterns'
import PixelArt from '../art/PixelArt'
import type { Exercise } from '../db/types'

/** Large exercise drawing at the top of a focus-mode page (single exercise). */
export default function ExerciseHero({ exercise }: { exercise: Exercise | undefined }) {
  const image = exerciseImage(exercise?.icon)
  return (
    <div className="exercise-hero" aria-hidden="true">
      {image ? (
        <img src={image.full} alt="" decoding="async" />
      ) : exercise ? (
        <PixelArt rows={PATTERN_ART[exercise.patternId]} size={96} />
      ) : null}
    </div>
  )
}
