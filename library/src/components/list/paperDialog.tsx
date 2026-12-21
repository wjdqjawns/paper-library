import { useMemo } from 'react'
import { EMPTY_LIST_FILTERS, buildLabelBook } from '../../services/listView'
import type { Paper } from '../../types/paper'
import { PaperPanel } from './paperPanel'

interface PaperDialogProps {
  paper: Paper
  /** 분류 라벨 표기를 맞추기 위한 전체 논문 목록 */
  papers: Paper[]
  onClose: () => void
}

/**
 * Dashboard 검색, Archive 용 논문 정보 창. 메타데이터를 보여 주고,
 * 왼쪽 'Detail' 로 노트 전체를, 오른쪽 '논문 열기' 로 원문 주소를 연다.
 * 가운데 창/오른쪽 패널 표시 방식은 Papers 화면과 같은 설정(usePanelMode)을 따른다.
 */
export function PaperDialog({ paper, papers, onClose }: PaperDialogProps) {
  const book = useMemo(() => buildLabelBook(papers), [papers])
  return <PaperPanel paper={paper} book={book} filters={EMPTY_LIST_FILTERS} onClose={onClose} />
}
