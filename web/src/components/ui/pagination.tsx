import { ChevronLeft, ChevronRight } from 'lucide-react'

type PaginationProps = {
  page: number
  pageSize: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  //Mostrando 1–10 de 23 tickets//
  itemLabel?: string
}

// Números a mostrar: primera, última y vecinas de la actual; null = "…" //
function getPageNumbers(page: number, totalPages: number): (number | null)[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((number) => number >= 1 && number <= totalPages).sort((a, b) => a - b)

  const result: (number | null)[] = []
  for (const [index, number] of sorted.entries()) {
    const previous = sorted[index - 1]
    if (previous !== undefined && number - previous > 1) result.push(null)
    result.push(number)
  }
  return result
}

const pageButton =
  'flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-40'

// Barra de paginación//
export function Pagination({ page, pageSize, total, totalPages, onPageChange, itemLabel = 'resultados' }: Readonly<PaginationProps>) {
  if (total === 0) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-label">
        Mostrando <span className="font-medium text-strong">{from}</span>–
        <span className="font-medium text-strong">{to}</span> de{' '}
        <span className="font-medium text-strong">{total}</span> {itemLabel}
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Página anterior"
            className={`${pageButton} text-icon hover:bg-hover hover:text-strong`}
          >
            <ChevronLeft className="size-4" />
          </button>

          {getPageNumbers(page, totalPages).map((number, index) =>
            number === null ? (
              <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-sm text-label">
                …
              </span>
            ) : (
              <button
                key={number}
                type="button"
                onClick={() => onPageChange(number)}
                aria-current={number === page ? 'page' : undefined}
                aria-label={`Página ${number}`}
                className={`${pageButton} ${
                  number === page ? 'bg-accent text-white' : 'text-body hover:bg-hover hover:text-strong'
                }`}
              >
                {number}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Página siguiente"
            className={`${pageButton} text-icon hover:bg-hover hover:text-strong`}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </nav>
  )
}
