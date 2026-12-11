// generica consumo api

// error de un campo que devuelve el api en VALIDATION_ERROR //
export type ApiErrorDetail = { field : string, message : string }

export class ApiError extends Error
{
    readonly status : number
    readonly code : string
    readonly details? : ApiErrorDetail[]
    
    constructor(status : number, code : string, message : string, details? : ApiErrorDetail[])
    {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.code = code
        this.details = details
    }
}

type ApiErrorBody = 
{
    error ? : { code?: string, message?: string, details? : ApiErrorDetail[] }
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
        throw new ApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con el servidor.')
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
            error?.details
        )
    }

    return body as T
}

// datos de paginacion global //
export type PaginationMeta = 
{
    page : number,
    pageSize : number,
    total : number,
    totalPages : number
}

// respuesta de la paginacion
export type Paginated<T> = 
{
    data : T[],
    pagination : PaginationMeta
}