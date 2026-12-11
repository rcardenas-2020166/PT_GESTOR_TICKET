// Esqueleto del dashboard mientras cargan las métricas //
export function DashboardSkeleton() {
  const card = 'rounded-xl border border-line bg-surface'
  return (
    <div aria-busy="true" aria-label="Cargando métricas" className="animate-pulse space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className={`${card} space-y-3 p-5`}>
            <div className="h-3.5 w-24 rounded bg-hover" />
            <div className="h-8 w-16 rounded bg-hover" />
            <div className="h-3 w-32 rounded bg-hover" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={`${card} h-64`} />
        <div className={`${card} h-64`} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={`${card} h-72`} />
        <div className={`${card} h-72`} />
      </div>
    </div>
  )
}
