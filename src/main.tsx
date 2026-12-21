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
import { seedDefaultExercises } from './db/defaults'

// oxlint-disable-next-line react/rules-of-hooks -- Framework7 plugin registration, not a React hook
Framework7.use([Tabs, Dialog, Actions, Sheet, Popup, Swipeout, Framework7React])

void requestPersistentStorage()
void seedDefaultExercises()

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
