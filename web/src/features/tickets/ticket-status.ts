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

//validacion de vista solo lo puedo editar el que lo creo mientras este en abierto //
export function canEditTicket(ticket : { createdBy : string, status : TicketStatus }, userId : string)
{
    return ticket.createdBy === userId && ticket.status === 'open'
}
