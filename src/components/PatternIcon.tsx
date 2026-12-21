import { PATTERN_ART } from '../art/patterns'
import PixelArt from '../art/PixelArt'
import type { PatternId } from '../db/types'

/** Minimal pixel-art icon for a movement pattern. */
export default function PatternIcon({ id, size = 44 }: { id: PatternId; size?: number }) {
  return <PixelArt rows={PATTERN_ART[id]} size={size} className="pattern-icon" />
}
