/**
 * 저장소 루트의 PAPER_LIBRARY.md (이 프로젝트의 사용법과 만든 사람 소개)를 읽는다.
 * 사이드바의 정보 버튼을 눌렀을 때만 내려받는다.
 */
const loaders = import.meta.glob<string>('../../../PAPER_LIBRARY.md', {
  query: '?raw',
  import: 'default',
})

/** 번들에 포함된 경로 (찾지 못했을 때 원인을 찾는 용도) */
export const aboutPaths = (): string[] => Object.keys(loaders)

/** 파일이 없으면 null, 비어 있으면 빈 문자열. */
export async function loadAbout(): Promise<string | null> {
  const load = Object.values(loaders)[0]
  if (!load) return null
  return (await load()).replace(/^\uFEFF/, '').trim()
}
