import type { Paper } from '../types/paper'

const PAPERS_URL = `${import.meta.env.BASE_URL}data/papers.json`

/** public/data/papers.json 을 불러온다. */
export async function fetchPapers(signal?: AbortSignal): Promise<Paper[]> {
  const response = await fetch(PAPERS_URL, { signal })
  if (!response.ok) {
    throw new Error(`papers.json 을 불러오지 못했습니다 (HTTP ${response.status})`)
  }
  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('papers.json 의 형식이 올바르지 않습니다 (배열이 아님)')
  }
  return data as Paper[]
}

/** 스키마상 제목의 공백은 밑줄로 저장되므로 표시할 때 되돌린다. */
export function displayTitle(paper: Paper): string {
  return paper.title.replace(/_/g, ' ')
}

/**
 * 논문 페이지 주소. url 이 없으면 DOI 로 대체하고, 둘 다 없거나 http(s) 가 아니면 null.
 * (데이터에 javascript: 같은 스킴이 섞여도 링크로 쓰지 않는다.)
 */
export function paperLink(paper: Paper): string | null {
  const { url, doi } = paper.metadata
  const candidate = url.trim() || (doi.trim() ? `https://doi.org/${doi.trim()}` : '')
  return /^https?:\/\//i.test(candidate) ? candidate : null
}

/**
 * 한 줄로 저장된 BibTeX 를 필드별 줄바꿈 형태로 정리한다.
 * 형식을 해석할 수 없으면 원문을 그대로 돌려준다.
 */
export function formatBibtex(raw: string): string {
  const text = raw.trim()
  const open = text.indexOf('{')
  if (!text.startsWith('@') || open === -1 || !text.endsWith('}')) return text

  const head = text.slice(0, open)
  const body = text.slice(open + 1, -1)
  const parts: string[] = []
  let depth = 0
  let inQuote = false
  let current = ''
  for (const ch of body) {
    if (ch === '"' && depth === 0) inQuote = !inQuote
    else if (!inQuote && ch === '{') depth++
    else if (!inQuote && ch === '}') depth--
    if (ch === ',' && depth === 0 && !inQuote) {
      parts.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  parts.push(current)

  const [key, ...fields] = parts.map((part) => part.trim()).filter(Boolean)
  if (depth !== 0 || inQuote || !key || fields.length === 0) return text
  return `${head}{${key},\n${fields.map((field) => `  ${field}`).join(',\n')}\n}`
}
