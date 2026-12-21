import { useMemo } from 'react'
import { DashboardSearch } from '../components/dashboard/dashboardSearch'
import { DonutCard } from '../components/dashboard/donutCard'
import { FieldGroupsCard } from '../components/dashboard/fieldGroupsCard'
import { PublicationTrend } from '../components/dashboard/publicationTrend'
import { RankCard } from '../components/dashboard/rankCard'
import { StatCards } from '../components/dashboard/statCards'
import type { LoadState } from '../hook/usePapers'
import { STATUS_LABEL, TYPE_LABEL } from '../services/archiveView'
import { STATUS_COLOR, computeStats, typeColor } from '../services/dashboardStats'
import type { ReadingStatus } from '../types/paper'

interface DashboardPageProps {
  state: LoadState
  onOpenArchive: () => void
}

const STATUS_SLICE_ORDER: ReadingStatus[] = ['completed', 'reading', 'unread']

export function DashboardPage({ state, onOpenArchive }: DashboardPageProps) {
  const papers = state.status === 'ready' ? state.papers : null
  const stats = useMemo(() => (papers ? computeStats(papers) : null), [papers])

  return (
    <div className="dashboard">
      <div className="dashboard__hero">
        <h1 className="dashboard__title">Paper Library</h1>
        <p className="dashboard__subtitle">Explore your research collection</p>
        <DashboardSearch papers={papers ?? []} onOpenArchive={onOpenArchive} />
      </div>

      {state.status === 'loading' && <div className="status-message">불러오는 중…</div>}
      {state.status === 'error' && (
        <div className="status-message status-message--error" role="alert">
          {state.message}
        </div>
      )}

      {stats && (
        <>
          <StatCards total={stats.total} byStatus={stats.byStatus} />

          <h2 className="dashboard__section">Library Analytics</h2>
          <PublicationTrend papers={papers ?? []} />

          <div className="dashboard__pair">
            <DonutCard
              title="Reading Status"
              slices={STATUS_SLICE_ORDER.map((status) => ({
                key: status,
                label: STATUS_LABEL[status],
                value: stats.byStatus[status],
                color: STATUS_COLOR[status],
              }))}
            />
            <DonutCard
              title="Publication Type"
              slices={stats.byType.map(({ type, count }) => ({
                key: type,
                label: TYPE_LABEL[type],
                value: count,
                color: typeColor(type),
              }))}
            />
          </div>

          <div className="dashboard__ranks">
            <FieldGroupsCard groups={stats.fields} />
            <RankCard
              title="Top Venues"
              subtitle="Where your papers were published"
              items={stats.venues}
              emptyText="학회/저널 정보가 없습니다."
            />
            <RankCard
              title="Top Authors"
              subtitle="Authors with the most papers"
              items={stats.authors}
              emptyText="저자 정보가 없습니다."
            />
          </div>
        </>
      )}
    </div>
  )
}
