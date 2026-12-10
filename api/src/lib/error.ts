import type { ContentfulStatusCode } from 'hono/utils/http-status'

// Esto servira para los detalles especificos de los errores 1 a muchos por eso lo meto 
// arrays
export type ErrorDetail = 
{
    field: string,
    message : string
}

export class AppError extends Error
{
    constructor(
        public readonly status : ContentfulStatusCode,
        public readonly code: string,
        message : string,
        public readonly details ? : ErrorDetail[]
    )
    {
        super(message)
        this.name = 'AppError'
    }
}

export const badRequest = (message : string) => 
    new AppError(400, 'BAD_REQUEST', message)

export const validationError = (details : ErrorDetail[]) =>
    new AppError(400, 'VALIDATION_ERROR', 'Los Datos no son válidos', details)

export const unauthorized = (message = 'No Autenticado') =>
  new AppError(401, 'UNAUTHORIZED', message)

export const forbidden = (message = 'Permisos Insuficientes') =>
    new AppError(403, 'FORBIDDEN', message);

export const notFound = (message = 'Recurso no Encontrado') =>
    new AppError(404, 'NOT_FOUND', message)

export const conflict = (message : string) =>
    new AppError(409, 'CONFLICT', message)