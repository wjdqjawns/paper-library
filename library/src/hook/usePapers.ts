import { useEffect, useState } from 'react'
import { fetchPapers } from '../services/papers'
import type { Paper } from '../types/paper'

export type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; papers: Paper[] }

/** papers.json 을 한 번 불러와 페이지들이 함께 쓴다. */
export function usePapers(): LoadState {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchPapers(controller.signal)
      .then((papers) => setState({ status: 'ready', papers }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : String(error),
        })
      })
    return () => controller.abort()
  }, [])

  return state
}
