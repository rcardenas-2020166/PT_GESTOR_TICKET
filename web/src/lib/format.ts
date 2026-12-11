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

// Duración legible a partir de horas: 0.5 → "30 min", 5.2 → "5.2 h", 52 → "2.2 días" //
export function formatDuration(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)} min`
  if (hours < 24) return `${hours.toFixed(1).replace(/\.0$/, '')} h`
  const days = hours / 24
  return `${days.toFixed(1).replace(/\.0$/, '')} ${days === 1 ? 'día' : 'días'}`
}
