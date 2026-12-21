import { useState } from 'react'
import {
  Archive,
  ChevronDown,
  Eye,
  FileText,
  Kanban,
  LayoutDashboard,
  List,
  Info,
  Network,
  Waypoints,
} from 'lucide-react'
// 버전은 library/package.json 의 "version" 을 그대로 표시한다.
import { version } from '../../../package.json'
import type { RouteId } from '../../hook/useHashRoute'
import { AboutDialog } from './aboutDialog'

export type NavItemId =
  | 'dashboard'
  | 'papers-list'
  | 'papers-kanban'
  | 'view-citation'
  | 'view-field'
  | 'archive'

type Icon = typeof Archive

interface NavLeaf {
  id: NavItemId
  label: string
  Icon: Icon
  /** 페이지가 구현되어 있는지. false 이면 비활성(준비 중)으로 표시한다. */
  ready: boolean
}

interface NavGroup {
  groupId: string
  label: string
  Icon: Icon
  children: NavLeaf[]
}

type NavEntry = NavLeaf | NavGroup

const isGroup = (entry: NavEntry): entry is NavGroup => 'children' in entry

const NAV: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard, ready: true },
  {
    groupId: 'papers',
    label: 'Papers',
    Icon: FileText,
    children: [
      { id: 'papers-list', label: 'List View', Icon: List, ready: true },
      { id: 'papers-kanban', label: 'Kanban View', Icon: Kanban, ready: true },
    ],
  },
  {
    groupId: 'view',
    label: 'View',
    Icon: Eye,
    children: [
      { id: 'view-citation', label: 'Citation Graph', Icon: Network, ready: false },
      { id: 'view-field', label: 'Research Field Graph', Icon: Waypoints, ready: false },
    ],
  },
  { id: 'archive', label: 'Archive', Icon: Archive, ready: true },
]

// 그룹 접힘 상태는 저장해 두고 다음 방문에도 유지한다. (기본: 모두 펼침)
const COLLAPSED_KEY = 'paper-library-sidebar-collapsed'

function readCollapsed(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

interface SideBarProps {
  activeItem: NavItemId
  /** 페이지가 구현된(ready) 항목을 눌렀을 때 호출된다. */
  onNavigate: (route: RouteId) => void
}

export function SideBar({ activeItem, onNavigate }: SideBarProps) {
  const [collapsed, setCollapsed] = useState<string[]>(readCollapsed)
  const [aboutOpen, setAboutOpen] = useState(false)

  const toggleGroup = (groupId: string) => {
    setCollapsed((current) => {
      const next = current.includes(groupId)
        ? current.filter((id) => id !== groupId)
        : [...current, groupId]
      try {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next))
      } catch {
        // 저장 실패는 무시한다 (현재 세션에서는 계속 적용됨).
      }
      return next
    })
  }

  const renderLeaf = ({ id, label, Icon, ready }: NavLeaf, nested: boolean) => {
    const active = id === activeItem
    return (
      <li key={id}>
        <button
          type="button"
          className={`sidebar__item${nested ? ' sidebar__item--nested' : ''}${
            active ? ' sidebar__item--active' : ''
          }`}
          aria-current={active ? 'page' : undefined}
          disabled={!ready}
          title={ready ? label : `${label} (준비 중)`}
          onClick={() => onNavigate(id as RouteId)}
        >
          <Icon size={nested ? 16 : 18} aria-hidden="true" />
          <span className="sidebar__label">{label}</span>
        </button>
      </li>
    )
  }

  return (
    <aside className="sidebar">
      <nav aria-label="Main">
        <ul className="sidebar__list">
          {NAV.map((entry) => {
            if (!isGroup(entry)) return renderLeaf(entry, false)

            const { groupId, label, Icon, children } = entry
            const open = !collapsed.includes(groupId)
            const hasActiveChild = children.some((child) => child.id === activeItem)
            return (
              <li key={groupId}>
                <button
                  type="button"
                  className={`sidebar__item sidebar__group${
                    hasActiveChild && !open ? ' sidebar__group--has-active' : ''
                  }`}
                  aria-expanded={open}
                  aria-controls={`sidebar-group-${groupId}`}
                  title={open ? `${label} 접기` : `${label} 펼치기`}
                  onClick={() => toggleGroup(groupId)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="sidebar__label">{label}</span>
                  <ChevronDown
                    size={14}
                    className={`sidebar__chevron${open ? '' : ' sidebar__chevron--closed'}`}
                    aria-hidden="true"
                  />
                </button>
                <ul
                  id={`sidebar-group-${groupId}`}
                  className="sidebar__list sidebar__sublist"
                  hidden={!open}
                >
                  {children.map((child) => renderLeaf(child, true))}
                </ul>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="sidebar__foot">
        <span className="sidebar__version" title="Version">
          Paper Library v{version}
        </span>
        <button
          type="button"
          className="icon-button sidebar__info"
          aria-label="About Paper Library"
          title="Info"
          onClick={() => setAboutOpen(true)}
        >
          <Info size={15} aria-hidden="true" />
        </button>
      </div>
      {aboutOpen && <AboutDialog version={version} onClose={() => setAboutOpen(false)} />}
    </aside>
  )
}
