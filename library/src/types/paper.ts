// public/schema/paper.schema.json 및 public/data/papers.json 의 구조와 동일하다.

export type PubType =
  | 'journal'
  | 'conference'
  | 'korean'
  | 'preprint'
  | 'workshop'
  | 'presentation'
  | 'technical_report'
  | 'thesis'

export type ReadingStatus = 'unread' | 'reading' | 'completed'

export interface PaperMetadata {
  authors: string[]
  publisher: string
  venue: string
  /** ISO 날짜 (YYYY-MM-DD) */
  date: string
  keywords: string[]
  abstract: string
  doi: string
  url: string
  website: string
  bibtex: string
}

export interface PaperReading {
  /** ISO 날짜 (YYYY-MM-DD) */
  created: string
  /** ISO 날짜 (YYYY-MM-DD) */
  updated: string
  status: ReadingStatus
  /** 0-10, 미지정이면 null */
  priority: number | null
  /** 0-10, 미지정이면 null */
  importance: number | null
  summary: string
}

export interface PaperClassification {
  research_fields: string[]
  methods: string[]
  applications: string[]
}

export interface Paper {
  /** BibTeX 인용 키이자 papers/<id> 폴더 이름 */
  id: string
  /** 공백이 밑줄(_)로 치환된 제목 */
  title: string
  pub_type: PubType
  metadata: PaperMetadata
  reading: PaperReading
  classification: PaperClassification
}
