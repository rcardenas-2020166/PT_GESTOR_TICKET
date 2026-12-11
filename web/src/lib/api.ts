// generica consumo api

export class ApiError extends Error
{
    readonly status : number
    readonly code : string
    
    constructor(status : number, code : string, message : string)
    {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.code = code
    }
}

type ApiErrorBody = 
{
    error ? : { code?: string, message?: string }
}

export async function apiFetch<T>(path : string, init : RequestInit = {}) : Promise<T> 
{
    let response : Response
    // hago la peticion pero si api detecta apagado tirar error de red
    try
    {
        response = await fetch(`/api${path}`, {
            ...init,
            credentials : 'include',
            headers : { 'Content-Type' : 'application/json', ...init.headers }
        })
    }
    catch {
        throw new ApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con el servidor. Revisa que el api esté corriendo.')
    }

    // leer cuerpo
    const body : unknown = await response.json().catch(() => null)

    // lanzar error api
    if(!response.ok)
    {
        const error = (body as ApiErrorBody | null)?.error
        throw new ApiError(
            response.status,
            error?.code ?? 'UNKNOWN_ERROR',
            error?.message ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.',
        )
    }

    return body as T
}