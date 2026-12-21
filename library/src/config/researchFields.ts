/**
 * 상위 연구 분야(research field)의 표시 이름.
 *
 * README 의 research_field 는 "상위/하위" 형태로 적는다. 예) control/adaptive-control
 *   - 상위: control, 하위: adaptive-control
 * 대시보드는 상위 분야별로 묶어서 보여준다. 여기에 없는 상위 분야도 사라지지 않고 그대로 표시된다.
 * (이름만 다듬고 싶을 때 여기에 추가한다. 키는 소문자로 적는다.)
 */
export const TOP_FIELD_LABELS: Record<string, string> = {
  control: 'Control',
  estimation: 'Estimation',
  robotics: 'Robotics',
  'system-identification': 'System Identification',
  ai: 'AI',
  'machine-learning': 'Machine Learning',
  applications: 'Applications',
}

/** 등록되지 않은 상위 분야 이름: slam-core → Slam Core */
export function topFieldLabel(key: string): string {
  return (
    TOP_FIELD_LABELS[key] ??
    key
      .split(/[-_\s]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ')
  )
}
