import type { ContentfulStatusCode } from 'hono/utils/http-status'

export class AppError extends Error
{
    constructor(
        public readonly status : ContentfulStatusCode,
        public readonly code: string,
        message : string
    )
    {
        super(message)
        this.name = 'AppError'
    }
}

export const badRequest = (message : string) => 
    new AppError(400, 'BAD_REQUEST', message)

export const unauthorized = (message = 'No Autenticado') =>
  new AppError(401, 'UNAUTHORIZED', message)

export const forbidden = (message = 'Permisos Insuficientes') =>
    new AppError(403, 'FORBIDDEN', message);

export const notFound = (message = 'Recurso no Encontrado') =>
    new AppError(404, 'NOT_FOUND', message)

export const conflict = (message : string) =>
    new AppError(409, 'CONFLICT', message)