import { apiFetch, type Paginated } from '@/lib/api'
import type { Agent, TicketDetail, TicketFilterValues, TicketListItem, TicketStatus } from './types'
import type { TicketInput } from './ticket-schema'

// api obtener tickets
export async function fetchTickets(filters: TicketFilterValues & { page ?: number})
{
    const params = new URLSearchParams()
    if (filters.status) params.set('status', filters.status)
    if (filters.priority) params.set('priority', filters.priority)
    if (filters.category) params.set('category', filters.category)
    if (filters.page) params.set('page', String(filters.page))
    if (filters.search) params.set('search', filters.search)

    const query = params.toString()
    return apiFetch<Paginated<TicketListItem>>(`/tickets${query ? `?${query}` : ''}`)
}

// post guardado de tickets //
export async function createTicket(input : TicketInput)
{
    const { data } = await apiFetch<{ data : { id : string }}>('/tickets', {
        method: 'POST',
        body: JSON.stringify(input),
    })
    return data
}

// gets complementarios //
export async function fetchTicket( ticketId : string )
{
    const { data } = await apiFetch<{ data : TicketDetail }>(`/tickets/${ticketId}`)
    return data
}

// agentes a los que se puede asignar todos menos el logueado //
export async function fetchAssignableAgents()
{
    const { data } = await apiFetch<{data : Agent[]}>('/users/assignable-agents')
    return data
}

// patch de asignaciones
export async function assignTicket(ticketId:string, agentId? : string)
{
    await apiFetch(`/tickets/${ticketId}/assign`,
        {
            method : 'PATCH',
            body : JSON.stringify(agentId ? { assigneeId : agentId } : {})
        })
}

// para tracking
export async function changeTicketStatus(ticketId : string, status : TicketStatus)
{
    await apiFetch(`/tickets/${ticketId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    })
}

// comentarios para el ticket //
export async function addComment(ticketId : string, content : string) {
     await apiFetch(`/tickets/${ticketId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
    })
}

// patch edición del ticket //
export async function updateTicket(ticketId : string, input : TicketInput)
{
    const { data } = await apiFetch<{ data : { id : string } }>(`/tickets/${ticketId}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
    })
    return data
}
