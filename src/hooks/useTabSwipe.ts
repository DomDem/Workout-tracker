import { f7 } from 'framework7-react'
import { useEffect } from 'react'

export const TABS = ['#view-training', '#view-progress', '#view-history']
let currentTab = 0

/** Remember the direction of a tab switch so the new tab slides in from that side. */
export function onTabClick(target: string) {
  const next = TABS.indexOf(target)
  if (next === currentTab || next < 0) return
  document.documentElement.dataset.tabdir = next > currentTab ? 'forward' : 'back'
  currentTab = next
}

/** Places where a sideways swipe means something else. */
const OWN_GESTURE = [
  '.sheet-modal',
  '.popup',
  '.actions-modal',
  '.dialog',
  '.photo-viewer',
  '.share-preview',
  '.winner',
  'input',
  'textarea',
  '.is-lifted',
  '.pattern-chips',
].join(',')

const EDGE = 28 // left edge belongs to swipe-back
const MIN_DX = 64
const MAX_MS = 700

/**
 * A quick sideways swipe on a tab's first page goes to the neighbouring tab (Tréning ⇄
 * Progres ⇄ História). Not inside sheets and dialogs, not from the back-swipe edge, not on
 * a sub-page and not during a workout, where the swipe moves between exercises.
 */
export function useTabSwipe() {
  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null

    function onStart(e: TouchEvent) {
      start = null
      if (e.touches.length !== 1) return
      const touch = e.touches[0]
      const target = e.target as Element | null
      if (touch.clientX < EDGE || target?.closest(OWN_GESTURE)) return
      const view = document.querySelector(TABS[currentTab])
      const page = view?.querySelector(':scope > .page-current, :scope > .page:last-child')
      if (!view || view.querySelectorAll(':scope > .page').length > 1) return
      if (page?.classList.contains('training-page') && page.classList.contains('is-active')) return
      start = { x: touch.clientX, y: touch.clientY, t: Date.now() }
    }

    function onEnd(e: TouchEvent) {
      const from = start
      start = null
      if (!from || e.changedTouches.length !== 1) return
      const touch = e.changedTouches[0]
      const dx = touch.clientX - from.x
      const dy = touch.clientY - from.y
      if (Math.abs(dx) < MIN_DX || Math.abs(dx) < 1.8 * Math.abs(dy)) return
      if (Date.now() - from.t > MAX_MS) return
      // An open swipeout (set row delete) closes first instead.
      if (document.querySelector('.swipeout-opened')) return
      const next = currentTab + (dx < 0 ? 1 : -1)
      if (next < 0 || next >= TABS.length) return
      onTabClick(TABS[next])
      f7.tab.show(TABS[next])
    }

    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchend', onEnd, { passive: true })
    document.addEventListener('touchcancel', () => (start = null), { passive: true })
    return () => {
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchend', onEnd)
    }
  }, [])
}
