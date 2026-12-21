import { useCallback, useSyncExternalStore } from 'react'

/** 논문 정보를 어디에 띄울지: center = 가운데 작은 창, side = 오른쪽 패널 */
export type PanelMode = 'center' | 'side'

const KEY = 'paper-library-panel-mode'
const listeners = new Set<() => void>()

function read(): PanelMode {
  try {
    return window.localStorage.getItem(KEY) === 'side' ? 'side' : 'center'
  } catch {
    return 'center'
  }
}

let current: PanelMode = read()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 모든 화면(Dashboard, Archive, List, Kanban)이 같은 설정을 쓰고, 선택은 저장된다. */
export function usePanelMode(): [PanelMode, () => void] {
  const mode = useSyncExternalStore(subscribe, () => current)
  const toggle = useCallback(() => {
    current = current === 'center' ? 'side' : 'center'
    try {
      window.localStorage.setItem(KEY, current)
    } catch {
      // 저장소를 못 쓰는 환경에서는 이번 방문 동안만 유지한다.
    }
    listeners.forEach((listener) => listener())
  }, [])
  return [mode, toggle]
}
