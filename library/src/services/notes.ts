/**
 * papers/<id>/README.md 에 직접 정리한 노트를 읽는다.
 * 파일은 빌드 때 번들에 포함되고, 해당 논문의 노트를 열 때만 내려받는다.
 */
const loaders = import.meta.glob<string>('../../../papers/*/README.md', {
  query: '?raw',
  import: 'default',
})

const byId = new Map<string, () => Promise<string>>()
for (const [path, load] of Object.entries(loaders)) {
  const match = /\/papers\/([^/]+)\/README\.md$/.exec(path)
  if (match) byId.set(match[1], load)
}

/** 번들에 포함된 노트의 논문 id 목록 (노트가 안 보일 때 원인을 찾는 용도) */
export const noteIds = (): string[] => [...byId.keys()]

export function hasNote(id: string): boolean {
  return byId.has(id)
}

/** 맨 위의 YAML front matter(--- … ---)는 메타데이터로 이미 보여주므로 본문만 돌려준다. */
export function stripFrontMatter(text: string): string {
  return text.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/, '')
}

/** 노트 본문. 파일이 없으면 null. */
export async function loadNote(id: string): Promise<string | null> {
  const load = byId.get(id)
  if (!load) return null
  return stripFrontMatter(await load()).trim()
}
