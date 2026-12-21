import { useCallback, useState } from 'react'

const PREFIX = 'paper-library-collapsed:'

/** 카드의 접힘 상태. 새로고침해도 유지되도록 localStorage 에 저장한다. */
export function useCollapsed(id: string): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(PREFIX + id) === '1'
    } catch {
      return false
    }
  })

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current
      try {
        window.localStorage.setItem(PREFIX + id, next ? '1' : '0')
      } catch {
        // 저장소를 못 쓰는 환경에서는 이번 방문 동안만 유지한다.
      }
      return next
    })
  }, [id])

  return [collapsed, toggle]
}
