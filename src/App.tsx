import { App as F7App, Link, Toolbar, ToolbarPane, View, Views } from 'framework7-react'

import HistoryPage from './pages/HistoryPage'
import SettingsPage from './pages/SettingsPage'
import TrainingPage from './pages/TrainingPage'

const trainingRoutes = [
  { path: '/', component: TrainingPage },
  { path: '/settings/', component: SettingsPage },
]

const f7params = {
  name: 'Tréningový zápisník',
  theme: 'ios',
  darkMode: 'auto' as const,
  colors: { primary: '#007aff' },
}

export default function App() {
  return (
    <F7App {...f7params}>
      <Views tabs className="safe-areas">
        <Toolbar tabbar icons bottom>
          <ToolbarPane>
            <Link tabLink="#view-training" tabLinkActive iconF7="flame_fill" text="Tréning" />
            <Link tabLink="#view-history" iconF7="clock_fill" text="História" />
          </ToolbarPane>
        </Toolbar>

        <View id="view-training" main tab tabActive url="/" routes={trainingRoutes} />
        <View id="view-history" tab url="/" routes={[{ path: '/', component: HistoryPage }]} />
      </Views>
    </F7App>
  )
}
