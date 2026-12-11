import { DetailCard } from '@/features/tickets/components/ticket-detail'

export type BreakdownItem = {
  key: string
  label: string
  value: number
  // clase de color de la barra (p. ej. "bg-blue-500") //
  barClassName: string
}

type BreakdownCardProps = {
  title: string
  items: BreakdownItem[]
}

// Distribución en barras horizontales: cantidad y porcentaje de cada valor //
export function BreakdownCard({ title, items }: Readonly<BreakdownCardProps>) {
  const total = items.reduce((sum, item) => sum + item.value, 0)

  return (
    <DetailCard title={title} actions={<span className="text-xs tabular-nums text-label">{total} en total</span>}>
      <ul className="space-y-3.5 p-5">
        {items.map((item) => {
          const percent = total === 0 ? 0 : Math.round((item.value / total) * 100)
          return (
            <li key={item.key}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-body">{item.label}</span>
                <span className="tabular-nums text-label">
                  <span className="font-semibold text-strong">{item.value}</span> · {percent}%
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-hover"
                role="meter"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div className={`h-full rounded-full ${item.barClassName}`} style={{ width: `${percent}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </DetailCard>
  )
}
