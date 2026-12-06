/**
 * Haptic feedback.
 *
 * iOS Safari has no Vibration API. The only way for a web app to get a haptic tick is a
 * real tap on an `<input type="checkbox" switch>` (iOS 18+): toggling a native switch plays
 * the system haptic. <Haptic /> (src/components/Haptic.tsx) lays an invisible switch label
 * over a button, so the user's own tap toggles it. On Android, `navigator.vibrate` is used.
 */
export function vibrate(ms = 10): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms)
    } catch {
      // ignore
    }
  }
}
