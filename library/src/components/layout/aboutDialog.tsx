import { X } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { aboutPaths, loadAbout } from '../../services/about'
import { ErrorBoundary } from '../common/errorBoundary'

const MarkdownView = lazy(() => import('../common/markdownView'))

type AboutState =
  | { status: 'loading' }
  | { status: 'ready'; text: string }
  | { status: 'missing' }
  | { status: 'error'; message: string }

interface AboutDialogProps {
  version: string
  onClose: () => void
}

/** 루트의 PAPER_LIBRARY.md 를 보여주는 대화상자. Esc, 배경 클릭, 닫기 버튼으로 닫는다. */
export function AboutDialog({ version, onClose }: AboutDialogProps) {
  const [about, setAbout] = useState<AboutState>({ status: 'loading' })
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let cancelled = false
    loadAbout().then(
      (text) => {
        if (!cancelled) setAbout(text === null ? { status: 'missing' } : { status: 'ready', text })
      },
      (error: unknown) => {
        if (!cancelled)
          setAbout({ status: 'error', message: error instanceof Error ? error.message : String(error) })
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="about__backdrop" onClick={onClose}>
      <div
        className="about"
        role="dialog"
        aria-modal="true"
        aria-label="About Paper Library"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="about__header">
          <div>
            <h2 className="about__title">About Paper Library</h2>
            <span className="about__sub">v{version} · PAPER_LIBRARY.md</span>
          </div>
          <button ref={closeRef} type="button" className="icon-button" aria-label="닫기" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="about__body">
          {about.status === 'loading' && <p className="panel__muted">불러오는 중…</p>}
          {about.status === 'missing' && (
            <p className="panel__muted">
              저장소 루트의 PAPER_LIBRARY.md 를 찾지 못했습니다. (번들에 포함된 파일: {aboutPaths().length}개)
            </p>
          )}
          {about.status === 'error' && (
            <p className="panel__error" role="alert">
              불러오지 못했습니다: {about.message}
            </p>
          )}
          {about.status === 'ready' &&
            (about.text === '' ? (
              <p className="panel__muted">PAPER_LIBRARY.md 가 비어 있습니다. 사용법과 만든 사람을 적어 두세요.</p>
            ) : (
              <ErrorBoundary title="PAPER_LIBRARY.md 를 화면에 그리지 못했습니다.">
                <Suspense fallback={<p className="panel__muted">그리는 중…</p>}>
                  <MarkdownView source={about.text} />
                </Suspense>
              </ErrorBoundary>
            ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
