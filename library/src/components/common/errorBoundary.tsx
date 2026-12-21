import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  /** 오류가 났을 때 보여줄 한 줄 안내 */
  title: string
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * 지연 로딩한 컴포넌트(마크다운 렌더러)가 실패해도 앱 전체가 사라지지 않게 막고,
 * 원인을 그대로 화면에 보여준다.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="panel__error" role="alert">
        <p>{this.props.title}</p>
        <pre className="panel__errordetail">{error.message}</pre>
        <p className="panel__muted">
          패키지가 바뀐 뒤라면 <code>library</code> 폴더에서 <code>npm install</code> 을 실행하고 개발 서버를
          다시 시작해 보세요.
        </p>
      </div>
    )
  }
}
