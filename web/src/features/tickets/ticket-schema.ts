import { z } from 'zod'
import type { TicketFormErrors } from './components/ticket-form'

// las mismas reglas del api son las mismas del front
export const ticketFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(5, 'El título debe tener al menos 5 caracteres')
        .max(200, 'El título no puede superar los 200 caracteres'),
    description: z
        .string()
        .trim()
        .min(10, 'Describe el problema con al menos 10 caracteres')
        .max(5000, 'La descripción no puede superar los 5000 caracteres'),
    category: z.enum(['hardware', 'software', 'network', 'access', 'other'], 'Selecciona una categoría'),
    priority: z.enum(['critical', 'high', 'medium', 'low'], 'Selecciona una prioridad'),
})

export type  TicketInput = z.infer<typeof ticketFormSchema>

// Convierte la lista de errores  en { campo: mensaje } para el formulario //
export function toFieldErrors(issues: { field: string; message: string }[]): TicketFormErrors {
  const errors: TicketFormErrors = {}
  for (const { field, message } of issues) {
    const key = field as keyof TicketFormErrors
    errors[key] ??= message
  }
  return errors
}