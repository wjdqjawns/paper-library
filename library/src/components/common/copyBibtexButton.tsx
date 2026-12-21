import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatBibtex } from '../../services/papers'

/** 클립보드 API 는 보안 컨텍스트(https, localhost)에서만 동작하므로 그 외에는 execCommand 로 대체한다. */
async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(area)
  if (!ok) throw new Error('copy failed')
}

interface CopyBibtexButtonProps {
  bibtex: string
  /** 아이콘 옆에 글자를 함께 보여준다 (상세 영역용) */
  withLabel?: boolean
}

export function CopyBibtexButton({ bibtex, withLabel = false }: CopyBibtexButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  // 복사 결과 표시는 잠시 후 원래 아이콘으로 되돌린다.
  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 1500)
    return () => window.clearTimeout(timer)
  }, [state])

  const label =
    state === 'copied' ? 'BibTeX 복사됨' : state === 'failed' ? '복사 실패' : 'BibTeX 복사'
  const Icon = state === 'copied' ? Check : state === 'failed' ? X : Copy

  return (
    <button
      type="button"
      className={`${withLabel ? 'text-button' : 'icon-button'}${
        state !== 'idle' ? ` icon-button--${state}` : ''
      }`}
      aria-label={label}
      title={label}
      disabled={!bibtex.trim()}
      onClick={(event) => {
        event.stopPropagation() // 행 선택이 토글되지 않도록
        copyText(formatBibtex(bibtex)).then(
          () => setState('copied'),
          () => setState('failed'),
        )
      }}
    >
      <Icon size={15} aria-hidden="true" />
      {withLabel && <span>{label}</span>}
    </button>
  )
}
