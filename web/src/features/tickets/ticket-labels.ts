import { AppWindow, Cpu, KeyRound, Shapes, Wifi, type LucideIcon } from 'lucide-react'
import type { TicketCategory, TicketPriority, TicketStatus } from './types'

// Textos en español y estilos visuales de cada valor de los enums //
export const statusOptions: Record<TicketStatus, { label: string; className: string; dotClassName: string }> = {
  open: {
    label: 'ABIERTO',
    className: 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-300',
    dotClassName: 'bg-blue-500',
  },
  in_progress: {
    label: 'EN PROGRESO',
    className: 'bg-amber-500/10 text-amber-800 ring-amber-500/25 dark:text-amber-300',
    dotClassName: 'bg-amber-500',
  },
  resolved: {
    label: 'RESUELTO',
    className: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    dotClassName: 'bg-emerald-500',
  },
  closed: {
    label: 'CERRADO',
    className: 'bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:text-slate-300',
    dotClassName: 'bg-slate-400',
  },
}

export const priorityOptions: Record<TicketPriority, { label: string; className: string; bars: number }> = {
  critical: { label: 'CRÍTICA', className: 'text-red-600 dark:text-red-400', bars: 4 },
  high: { label: 'ALTA', className: 'text-orange-600 dark:text-orange-400', bars: 3 },
  medium: { label: 'MEDIA', className: 'text-amber-600 dark:text-amber-400', bars: 2 },
  low: { label: 'BAJA', className: 'text-slate-500 dark:text-slate-400', bars: 1 },
}

export const categoryOptions: Record<TicketCategory, { label: string; icon: LucideIcon }> = {
  hardware: { label: 'Hardware', icon: Cpu },
  software: { label: 'Software', icon: AppWindow },
  network: { label: 'Red', icon: Wifi },
  access: { label: 'Accesos', icon: KeyRound },
  other: { label: 'Otro', icon: Shapes },
}

// Texto del botón para hacer el tracking del ticket //
export const statusActionLabels: Record<TicketStatus, string> = 
{
  open: 'Reabrir Ticket',
  in_progress: 'Iniciar Revisión',
  resolved: 'Marcar como Resuelto',
  closed: 'Cerrar Ticket',
}

// Listas ordenadas para selects y filtros //
export const statusList = Object.keys(statusOptions) as TicketStatus[]
export const priorityList = Object.keys(priorityOptions) as TicketPriority[]
export const categoryList = Object.keys(categoryOptions) as TicketCategory[]
