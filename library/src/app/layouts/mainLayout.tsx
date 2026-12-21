import { useEffect, type ReactNode } from 'react'
import { Header } from '../../components/layout/header'
import { SideBar, type NavItemId } from '../../components/layout/sideBar'
import { useCollapsed } from '../../hook/useCollapsed'
import type { RouteId } from '../../hook/useHashRoute'
import type { ThemeMode } from '../../hook/useTheme'

interface MainLayoutProps {
  pageTitle: string
  activeItem: NavItemId
  onNavigate: (route: RouteId) => void
  themeMode: ThemeMode
  onThemeChange: (mode: ThemeMode) => void
  children: ReactNode
}

export function MainLayout({
  pageTitle,
  activeItem,
  onNavigate,
  themeMode,
  onThemeChange,
  children,
}: MainLayoutProps) {
  // 사이드바 표시 여부는 저장해 두고 새로고침 후에도 유지한다.
  const [sidebarHidden, toggleSidebar] = useCollapsed('sidebar-hidden')
  // 가운데 창은 body 로 렌더되므로, 사이드바 폭 변수는 최상위(html)에 둔다.
  useEffect(() => {
    document.documentElement.classList.toggle('no-sidebar', sidebarHidden)
    return () => document.documentElement.classList.remove('no-sidebar')
  }, [sidebarHidden])
  return (
    <div className={`layout${sidebarHidden ? ' layout--no-sidebar' : ''}`}>
      <Header
        pageTitle={pageTitle}
        themeMode={themeMode}
        onThemeChange={onThemeChange}
        sidebarHidden={sidebarHidden}
        onToggleSidebar={toggleSidebar}
      />
      <SideBar activeItem={activeItem} onNavigate={onNavigate} />
      <main className="layout__main">
        <div className="layout__content">{children}</div>
      </main>
    </div>
  )
}
