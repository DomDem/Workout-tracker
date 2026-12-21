import { App as F7App, Link, Toolbar, ToolbarPane, View, Views } from 'framework7-react'

import TemplateEditor from './components/TemplateEditor'
import UpdateBanner from './components/UpdateBanner'
import { closeTemplateEditor, useTemplateEditorTarget } from './hooks/useTemplateEditor'
import ExerciseProgressPage from './pages/ExerciseProgressPage'
import HistoryPage from './pages/HistoryPage'
import ProgressPage from './pages/ProgressPage'
import SettingsPage from './pages/SettingsPage'
import TrainingPage from './pages/TrainingPage'
import WorkoutDetailPage from './pages/WorkoutDetailPage'

const trainingRoutes = [
  { path: '/', component: TrainingPage },
  { path: '/settings/', component: SettingsPage },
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
  darkMode: 'auto' as const,
  colors: { primary: '#007aff' },
  dialog: { buttonOk: 'OK', buttonCancel: 'Zrušiť' },
}

export default function App() {
  const editorTarget = useTemplateEditorTarget()
  return (
    <F7App {...f7params}>
      <Views tabs className="safe-areas">
        <Toolbar tabbar icons bottom>
          <ToolbarPane>
            <Link tabLink="#view-training" tabLinkActive iconF7="flame_fill" text="Tréning" />
            <Link tabLink="#view-progress" iconF7="chart_bar_alt_fill" text="Progres" />
            <Link tabLink="#view-history" iconF7="clock_fill" text="História" />
          </ToolbarPane>
        </Toolbar>

        <View id="view-training" main tab tabActive url="/" routes={trainingRoutes} />
        <View id="view-progress" tab url="/" routes={progressRoutes} />
        <View id="view-history" tab url="/" routes={historyRoutes} />
      </Views>
      <TemplateEditor target={editorTarget} onClose={closeTemplateEditor} />
      <UpdateBanner />
    </F7App>
  )
}
