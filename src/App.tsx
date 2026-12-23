import { f7ready, App as F7App, Link, Toolbar, ToolbarPane, View, Views } from 'framework7-react'
import { useEffect } from 'react'

import Glyph from './components/Glyph'
import TemplateEditor from './components/TemplateEditor'
import { applyAppearance, initialDarkMode, updateThemeColor } from './lib/appearance'
import UpdateBanner from './components/UpdateBanner'
import WinnerScreen from './components/WinnerScreen'
import { closeTemplateEditor, useTemplateEditorTarget } from './hooks/useTemplateEditor'
import ExerciseProgressPage from './pages/ExerciseProgressPage'
import HistoryPage from './pages/HistoryPage'
import ProgressPage from './pages/ProgressPage'
import SettingsPage from './pages/SettingsPage'
import TemplateDetailPage from './pages/TemplateDetailPage'
import TrainingPage from './pages/TrainingPage'
import WorkoutDetailPage from './pages/WorkoutDetailPage'

const trainingRoutes = [
  { path: '/', component: TrainingPage },
  { path: '/settings/', component: SettingsPage },
  { path: '/template/:id/', component: TemplateDetailPage },
]

const progressRoutes = [
  { path: '/', component: ProgressPage },
  { path: '/exercise/:id/', component: ExerciseProgressPage },
]

const historyRoutes = [
  { path: '/', component: HistoryPage },
  { path: '/workout/:id/', component: WorkoutDetailPage },
]

const f7params = {
  name: 'Tréningový zápisník',
  theme: 'ios',
  darkMode: initialDarkMode(),
  // "Oceľ" – a faded steel blue (light mode shade; dark mode overrides it in app.css).
  colors: { primary: '#46607a' },
  dialog: { buttonOk: 'OK', buttonCancel: 'Zrušiť' },
}

const TABS = ['#view-training', '#view-progress', '#view-history']
let currentTab = 0

/** Remember the direction of a tab switch so the new tab slides in from that side. */
function onTabClick(target: string) {
  const next = TABS.indexOf(target)
  if (next === currentTab) return
  document.documentElement.dataset.tabdir = next > currentTab ? 'forward' : 'back'
  currentTab = next
}

export default function App() {
  const editorTarget = useTemplateEditorTarget()
  useEffect(() => {
    f7ready((app) => {
      applyAppearance()
      app.on('darkModeChange', updateThemeColor)
    })
  }, [])
  return (
    <F7App {...f7params}>
      <Views tabs className="safe-areas">
        <Toolbar tabbar icons bottom>
          <ToolbarPane>
            <Link
              tabLink="#view-training"
              tabLinkActive
              onClick={() => onTabClick('#view-training')}
            >
              <Glyph name="barbell" />
              <span className="tabbar-label">Tréning</span>
            </Link>
            <Link tabLink="#view-progress" onClick={() => onTabClick('#view-progress')}>
              <Glyph name="chart" />
              <span className="tabbar-label">Progres</span>
            </Link>
            <Link tabLink="#view-history" onClick={() => onTabClick('#view-history')}>
              <Glyph name="calendar" />
              <span className="tabbar-label">História</span>
            </Link>
          </ToolbarPane>
        </Toolbar>

        <View id="view-training" main tab tabActive url="/" routes={trainingRoutes} />
        <View id="view-progress" tab url="/" routes={progressRoutes} />
        <View id="view-history" tab url="/" routes={historyRoutes} />
      </Views>
      <TemplateEditor target={editorTarget} onClose={closeTemplateEditor} />
      <WinnerScreen />
      <UpdateBanner />
    </F7App>
  )
}
