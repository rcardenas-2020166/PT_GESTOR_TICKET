import { z } from 'zod'

export const createCommentSchema = z.object({
    content : z
        .string()
        .trim()
        .min(1, 'El comentario no puede estar vacío')
        .max(2000, 'El comentario no puede superar los 2000 caracteres')
})

export type CreateCommentInput = z.infer<typeof createCommentSchema>