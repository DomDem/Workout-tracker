import { useId } from 'react'

/**
 * Invisible iOS switch covering its (position: relative) parent. A tap on the parent hits
 * this label, which toggles the hidden switch → iOS plays a haptic tick; the click then
 * bubbles to the parent's own onClick as usual. See src/lib/haptics.ts.
 */
export default function Haptic() {
  const id = useId()
  return (
    <label htmlFor={id} className="haptic-layer" aria-hidden="true">
      <input
        id={id}
        type="checkbox"
        // `switch` is a Safari 17.4+ attribute; React passes it through as-is.
        {...{ switch: '' }}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      />
    </label>
  )
}
