import { z } from 'zod'
import { ticketCategoryEnum, ticketPriorityEnum, ticketStatusEnum } from '../db/schema' 

const category = z.enum(ticketCategoryEnum.enumValues)
const priority = z.enum(ticketPriorityEnum.enumValues)
const status = z.enum(ticketStatusEnum.enumValues)

const title = z
    .string()
    .trim()
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(200, 'El título no puede superar los 200 caracteres')


const description = z
    .string()
    .trim()
    .min(10, 'Describe el problema con al menos 10 caracteres')
    .max(5000, 'La descripción no puede superar los 5000 caracteres')


export const ticketIdParamSchema = z.object({
    id : z.uuid('El id del Ticket no es válido')
})

export const createTicketSchema = z.object({
    title,
    description,
    category,
    priority
})

export const updateTicketSchema = createTicketSchema
    .partial()
    .refine((data) => Object.values(data).some((value) => value !== undefined),
    {
        message : 'Envía un campo para actualizar'
    })

 
export const assignTicketSchema = z.object({
    assigneeId : z.string().trim().min(1, 'El agente no es válido').optional()
})

    

export const changeTicketStatusSchema = z.object({
    status
})


export const listTicketQuerySchema = z.object({
    status : status.optional(),
    priority : priority.optional(),
    category : category.optional(),
    search : z.string().trim().max(100, 'La búsqueda no puede superar los 100 caracteres').optional(),
    page : z.coerce.number().int().min(1).default(1),
    pageSize : z.coerce.number().int().min(1).max(50).default(10)
})


export type CreateTicketInput = z.infer<typeof createTicketSchema>
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>
export type ListTicketQuery = z.infer<typeof listTicketQuerySchema>
export type AssignTicketInput = z.infer<typeof assignTicketSchema>