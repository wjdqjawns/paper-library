import { useCallback, useEffect, useState } from 'react'

/** 지금 이동할 수 있는 페이지. 새 페이지를 만들면 여기에 추가한다. */
export type RouteId = 'dashboard' | 'papers-list' | 'papers-kanban' | 'archive'

const ROUTES: RouteId[] = ['dashboard', 'papers-list', 'papers-kanban', 'archive']
const DEFAULT_ROUTE: RouteId = 'dashboard'

function readRoute(): RouteId {
  const name = window.location.hash.replace(/^#\/?/, '')
  return (ROUTES as string[]).includes(name) ? (name as RouteId) : DEFAULT_ROUTE
}

/**
 * 주소의 해시(#/archive)로 페이지를 구분한다.
 * 정적 호스팅(GitHub Pages)에서 서버 설정 없이 새로고침과 뒤로가기가 동작한다.
 */
export function useHashRoute(): [RouteId, (route: RouteId) => void] {
  const [route, setRoute] = useState<RouteId>(readRoute)

  useEffect(() => {
    const onChange = () => setRoute(readRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: RouteId) => {
    window.location.hash = `/${next}`
  }, [])

  return [route, navigate]
}
