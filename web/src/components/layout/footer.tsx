export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="flex min-h-12 flex-wrap items-center justify-center gap-x-6 gap-y-1 border-t border-line bg-surface px-4 py-2.5 text-xs text-label sm:justify-between sm:px-6">
      <span>© {year} Desarrollo R.C</span>
      <span>Sistema Gestor de Tickets</span>
    </footer>
  )
}
