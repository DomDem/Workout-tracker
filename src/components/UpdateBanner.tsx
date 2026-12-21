import { Button } from 'framework7-react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/**
 * Registers the service worker and, when a new version has been downloaded, offers to
 * switch to it (instead of having to close the app twice).
 */
export default function UpdateBanner() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Check for a new version every hour while the app is open.
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000)
    },
  })

  if (!needRefresh) return null
  return (
    <div className="update-banner glass" role="status">
      <span>Je dostupná nová verzia</span>
      <Button small round fill onClick={() => void updateServiceWorker(true)}>
        Aktualizovať
      </Button>
      <a className="link update-dismiss" onClick={() => setNeedRefresh(false)} aria-label="Neskôr">
        ✕
      </a>
    </div>
  )
}
