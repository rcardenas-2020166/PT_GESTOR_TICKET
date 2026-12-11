import { formatDateTime, formatRelativeDate } from '@/lib/format'
import { statusOptions } from '../ticket-labels'
import type { TicketStatusChange } from '../types'
import { DetailCard } from './ticket-detail'

// Historial de estados como línea de tiempo (más reciente arriba) //
export function TicketHistory({ history }: Readonly<{ history: TicketStatusChange[] }>) {
  const ordered = [...history].reverse()

  return (
    <DetailCard title="Historial">
      <ol className="px-5 py-4">
        {ordered.map((change, index) => {
          const isLast = index === ordered.length - 1
          const to = statusOptions[change.toStatus]
          return (
            <li key={change.id} className="relative flex gap-3 pb-4 last:pb-0">
              {/* línea vertical que une los puntos */}
              {!isLast && <span aria-hidden="true" className="absolute left-[5px] top-4 h-[calc(100%-8px)] w-px bg-line" />}
              <span aria-hidden="true" className={`relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-surface ${to.dotClassName}`} />

              <div className="min-w-0 text-sm">
                <p className="text-body">
                  <span className="font-medium text-strong">{change.changedByUser.name}</span>{' '}
                  {change.fromStatus ? (
                    <>
                      cambió el estado de <span className="font-medium">{statusOptions[change.fromStatus].label}</span> a{' '}
                      <span className="font-medium">{to.label}</span>
                    </>
                  ) : (
                    'creó el ticket'
                  )}
                </p>
                <time dateTime={change.changedAt} title={formatDateTime(change.changedAt)} className="text-xs text-label">
                  {formatRelativeDate(change.changedAt)}
                </time>
              </div>
            </li>
          )
        })}
      </ol>
    </DetailCard>
  )
}
