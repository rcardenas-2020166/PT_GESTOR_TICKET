import type { TicketStatus } from './types';

// igual que en el api forzado el tracking correcto
const nextStatusOf : Record<TicketStatus, TicketStatus | null> =
{
    open : 'in_progress',
    in_progress : 'resolved',
    resolved : 'closed',
    closed : null
}

export function getNextStatus(status : TicketStatus)
{
    return nextStatusOf[status]
}