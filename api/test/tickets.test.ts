import { beforeAll, describe, expect, test } from 'bun:test'
import { createUserSession, request, resetDatabase, validTicket } from './helper'

let employee : string
let agent : string

beforeAll(async () => {
    await resetDatabase()
    employee = await createUserSession('Empleado Test', 'empleado@test.com', 'employee')
    agent = await createUserSession('Agente Test', 'agente@test.com', 'agent')
})

describe('tickets', () => {
    test('crear ticket: queda abierto sin asignar y con su primer registro de historial', async () => {
        // datos invalido 400 con el detalle de cada campo //
        const invalid = await request(employee, 'POST', '/api/tickets', { title : 'x', category : 'otra' })
        expect(invalid.status).toBe(400)
        expect(invalid.body.error.code).toBe('VALIDATION_ERROR')
        expect(invalid.body.error.details.map((detail : { field : string }) => detail.field)).toEqual(
            expect.arrayContaining(['title', 'description', 'category', 'priority'])
        )

        // datos válidos 201 y el ticket por defecto abierto //
        const created = await request(employee, 'POST', '/api/tickets', validTicket)
        expect(created.status).toBe(201)
        expect(created.body.data).toMatchObject({ status : 'open', assignedTo : null, resolvedAt : null })

        const detail = await request(employee, 'GET', `/api/tickets/${created.body.data.id}`)
        expect(detail.body.data.statusHistory).toHaveLength(1)
        expect(detail.body.data.statusHistory[0]).toMatchObject({ fromStatus : null, toStatus : 'open' })
    })

    test(' solo un agente puede asignar y a otro agente', async () => {
        const { body } = await request(employee, 'POST', '/api/tickets', validTicket)
        const ticketId = body.data.id

        // un empleado no puede asignar 403 //
        const byEmployee = await request(employee, 'PATCH', `/api/tickets/${ticketId}/assign`, {})
        expect(byEmployee.status).toBe(403)

        // no se puede asignar a un empleado 422 //
        const detail = await request(employee, 'GET', `/api/tickets/${ticketId}`)
        const toEmployee = await request(agent, 'PATCH', `/api/tickets/${ticketId}/assign`, { assigneeId : detail.body.data.createdBy })
        expect(toEmployee.status).toBe(422)

        // un agente se lo asigna a sí mismo 200 //
        const byAgent = await request(agent, 'PATCH', `/api/tickets/${ticketId}/assign`, {})
        expect(byAgent.status).toBe(200)
        expect(byAgent.body.data.assignedTo).not.toBeNull()
    })

    test('cambiar estado: respeta el flujo, llena resolved_at y registra el historial', async () => {
        const { body } = await request(employee, 'POST', '/api/tickets', validTicket)
        const ticketId = body.data.id
        await request(agent, 'PATCH', `/api/tickets/${ticketId}/assign`, {})

        // no se puede saltar de abierto a cerrado 409 //
        const skip = await request(agent, 'PATCH', `/api/tickets/${ticketId}/status`, { status : 'closed' })
        expect(skip.status).toBe(409)
        expect(skip.body.error.code).toBe('INVALID_STATUS_TRANSITION')

        // abierto a en progreso todavía sin resolved_at //
        const inProgress = await request(agent, 'PATCH', `/api/tickets/${ticketId}/status`, { status : 'in_progress' })
        expect(inProgress.status).toBe(200)
        expect(inProgress.body.data.resolvedAt).toBeNull()

        // en progreos a resuelto el servidor llena resolved_at //
        const resolved = await request(agent, 'PATCH', `/api/tickets/${ticketId}/status`, { status : 'resolved' })
        expect(resolved.status).toBe(200)
        expect(resolved.body.data.resolvedAt).not.toBeNull()

        // el historial guarda cada paso en orden //
        const detail = await request(employee, 'GET', `/api/tickets/${ticketId}`)
        const steps = detail.body.data.statusHistory.map((change : { fromStatus : string | null, toStatus : string }) => `${change.fromStatus} - ${change.toStatus}`)
        expect(steps).toEqual(['null - open', 'open - in_progress', 'in_progress - resolved'])
    })
})
