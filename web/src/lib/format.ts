// Utilidades de formato para la interfaz //

// Iniciales para avatares //
export function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('')
}

const relativeFormatter = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
const dateFormatter = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['week', 60 * 60 * 24 * 7],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
]

export function formatRelativeDate(value: string | Date) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return relativeFormatter.format(Math.round(seconds / unitSeconds), unit)
    }
  }
  return 'hace un momento'
}

export function formatDateTime(value: string | Date) {
  return dateFormatter.format(new Date(value))
}
