import { apiFetch } from '@/lib/api'
import type { TicketFilterValues, TicketListItem } from './types'
import type { TicketInput } from './ticket-schema'

// api obtener tickets
export async function fetchTickets(filters: TicketFilterValues)
{
    const params = new URLSearchParams()
    if (filters.status) params.set('status', filters.status)
    if (filters.priority) params.set('priority', filters.priority)
    if (filters.category) params.set('category', filters.category)

    const query = params.toString()
    const { data } = await apiFetch<{ data: TicketListItem[] }>(`/tickets${query ? `?${query}` : ''}`)
    return data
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