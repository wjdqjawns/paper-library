import { BookOpen, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import type { ThemeMode } from '../../hook/useTheme'
import { ThemeToggle } from './themeToggle'

interface HeaderProps {
  pageTitle: string
  themeMode: ThemeMode
  onThemeChange: (mode: ThemeMode) => void
  sidebarHidden: boolean
  onToggleSidebar: () => void
}

export function Header({ pageTitle, themeMode, onThemeChange, sidebarHidden, onToggleSidebar }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__brand">
        <button
          type="button"
          className="icon-button"
          aria-label={sidebarHidden ? '사이드바 보이기' : '사이드바 숨기기'}
          aria-pressed={sidebarHidden}
          title={sidebarHidden ? '사이드바 보이기' : '사이드바 숨기기'}
          onClick={onToggleSidebar}
        >
          {sidebarHidden ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
        </button>
        <BookOpen size={18} aria-hidden="true" />
        <span className="header__name">Paper Library</span>
        <span className="header__divider" aria-hidden="true">/</span>
        <span className="header__page">{pageTitle}</span>
      </div>
      <ThemeToggle mode={themeMode} onChange={onThemeChange} />
    </header>
  )
}
