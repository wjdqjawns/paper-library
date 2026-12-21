import { ArchivePage } from '../pages/archive'
import { DashboardPage } from '../pages/dashboard'
import { PapersKanbanPage } from '../pages/papersKanban'
import { PapersListPage } from '../pages/papersList'
import { useHashRoute, type RouteId } from '../hook/useHashRoute'
import { usePapers } from '../hook/usePapers'
import { useTheme } from '../hook/useTheme'
import { MainLayout } from './layouts/mainLayout'

const PAGE_TITLE: Record<RouteId, string> = {
  dashboard: 'Dashboard',
  'papers-list': 'Papers · List View',
  'papers-kanban': 'Papers · Kanban View',
  archive: 'Archive',
}

export function App() {
  const { mode, setMode } = useTheme()
  const [route, navigate] = useHashRoute()
  // papers.json 은 앱에서 한 번만 불러와 페이지들이 함께 쓴다.
  const papers = usePapers()

  return (
    <MainLayout
      pageTitle={PAGE_TITLE[route]}
      activeItem={route}
      onNavigate={navigate}
      themeMode={mode}
      onThemeChange={setMode}
    >
      {route === 'dashboard' && (
        <DashboardPage state={papers} onOpenArchive={() => navigate('archive')} />
      )}
      {route === 'papers-list' && <PapersListPage state={papers} />}
      {route === 'papers-kanban' && <PapersKanbanPage state={papers} />}
      {route === 'archive' && <ArchivePage state={papers} />}
    </MainLayout>
  )
}
