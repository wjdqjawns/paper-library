import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

// index.html 의 인라인 스크립트와 동일한 키를 사용한다.
const STORAGE_KEY = 'paper-library-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readStoredMode(): ThemeMode {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') return value
  } catch {
    // localStorage 접근이 막힌 환경에서는 기본값을 사용한다.
  }
  return 'system'
}

export function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode)
  const [resolved, setResolved] = useState<ResolvedTheme>(
    () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
  )

  // 모드가 바뀌거나(system 인 경우) OS 테마가 바뀔 때 <html data-theme> 를 갱신한다.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY)
    const apply = () => {
      const next: ResolvedTheme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode
      document.documentElement.dataset.theme = next
      setResolved(next)
    }
    apply()
    if (mode !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [mode])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 저장 실패는 무시한다 (현재 세션에서는 계속 적용됨).
    }
  }, [])

  return { mode, resolved, setMode }
}
