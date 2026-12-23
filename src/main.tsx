import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Framework7 from 'framework7/lite'
import Actions from 'framework7/components/actions'
import Dialog from 'framework7/components/dialog'
import Popup from 'framework7/components/popup'
import Sheet from 'framework7/components/sheet'
import Swipeout from 'framework7/components/swipeout'
import Tabs from 'framework7/components/tabs'
import Framework7React from 'framework7-react'

// Framework7 core + only the components the app uses (keeps the bundle small).
import 'framework7/css'
import 'framework7/components/tabs/css'
import 'framework7/components/dialog/css'
import 'framework7/components/actions/css'
import 'framework7/components/sheet/css'
import 'framework7/components/popup/css'
import 'framework7/components/swipeout/css'
import 'framework7-icons/css/framework7-icons.css'
import './styles/app.css'

import App from './App'
import { requestPersistentStorage } from './db/db'
import { seedDefaults } from './db/defaults'
import { autoSnapshot, snapshotBeforeUpgrade } from './db/snapshots'
import { applyDevicePreview } from './lib/devicePreview'

// oxlint-disable-next-line react/rules-of-hooks -- Framework7 plugin registration, not a React hook
Framework7.use([Tabs, Dialog, Actions, Sheet, Popup, Swipeout, Framework7React])

applyDevicePreview()
void requestPersistentStorage()

async function start() {
  // Data safety first: copy the data before an app update migrates it (must run before
  // anything opens the database), then seed defaults and take the daily/update snapshot.
  try {
    await snapshotBeforeUpgrade(__APP_VERSION__)
  } catch (err) {
    console.error('Snapshot before upgrade failed', err)
  }
  createRoot(document.getElementById('app')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  try {
    await seedDefaults()
    await autoSnapshot(__APP_VERSION__)
  } catch (err) {
    console.error('Startup data tasks failed', err)
  }
}

void start()
