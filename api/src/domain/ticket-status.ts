import type { TicketStatus } from '../db/schema'
import { AppError } from '../lib/error'

// 1 ABIERTO
// 2 PROGRESO
// 3 RESUELTO
// 4 CERRADO

export const statusTransitions : Record<TicketStatus, readonly TicketStatus[]> =
{
    open : ['in_progress'],
    in_progress : ['resolved'],
    resolved : ['closed'],
    closed : []
}

export const StatusLabels : Record<TicketStatus, string> = {
    open : 'ABIERTO',
    in_progress  : 'EN PROGRESO',
    resolved : 'RESUELTO',
    closed : 'CERRADO'
}

export function canTransition(from : TicketStatus, to : TicketStatus) : boolean
{
    return statusTransitions[from].includes(to)
} 

export function assertValidTransition(from : TicketStatus, to : TicketStatus) : void
{
    if(!canTransition(from, to))
    {
        throw new AppError(
            409,
            'INVALIDA_STATUS_TRANSITION',
            `No se puede cambiar un ticket de "${StatusLabels[from]}" a "${StatusLabels[to]}"`
        )
    }
}
