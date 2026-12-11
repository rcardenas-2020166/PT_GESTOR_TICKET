import type { LucideIcon } from 'lucide-react'

type KpiTone = 'default' | 'warning'

type KpiCardProps = {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  // warning: resalta la tarjeta cuando requiere atención //
  tone?: KpiTone
}

const tones: Record<KpiTone, { card: string; icon: string }> = {
  default: { card: 'border-line', icon: 'bg-active text-accent' },
  warning: { card: 'border-amber-500/40', icon: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
}

// Indicador principal: número grande con su etiqueta //
export function KpiCard({ label, value, hint, icon: Icon, tone = 'default' }: Readonly<KpiCardProps>) {
  const styles = tones[tone]
  return (
    <div className={`rounded-xl border bg-surface p-5 ${styles.card}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-label">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${styles.icon}`}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-strong">{value}</p>
      {hint && <p className="mt-1 text-xs text-label">{hint}</p>}
    </div>
  )
}
