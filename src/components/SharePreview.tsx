import { Button } from 'framework7-react'
import { useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'

import { shareCard } from '../lib/photoActions'
import Glyph from './Glyph'
import Haptic from './Haptic'

/**
 * What will be shared, before it is: the story image as a post preview, then Zdieľať
 * (share sheet → Uložiť obrázok, Instagram, správy…) or Zavrieť.
 */
export default function SharePreview({
  open,
  card,
  onClose,
}: {
  open: boolean
  card: File | null
  onClose: () => void
}) {
  const url = useMemo(() => (card ? URL.createObjectURL(card) : null), [card])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  if (!open) return null
  return createPortal(
    <div className="share-preview" role="dialog" aria-label="Náhľad zdieľania" onClick={onClose}>
      <div className="share-preview-image" onClick={(e) => e.stopPropagation()}>
        {card && url ? <img src={url} alt="Obrázok tréningu na zdieľanie" /> : <span>…</span>}
      </div>
      <div className="share-preview-actions" onClick={(e) => e.stopPropagation()}>
        <Button large tonal onClick={onClose}>
          Zavrieť
        </Button>
        <Button large fill disabled={!card} onClick={() => card && void shareCard(card)}>
          <Glyph name="share" size={20} />
          Zdieľať
          <Haptic />
        </Button>
      </div>
    </div>,
    document.body,
  )
}
