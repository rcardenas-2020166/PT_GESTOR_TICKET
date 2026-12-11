// valida una variable que debe de ser obligatoria para el arranque
function required(name : string) : string
{
    const value = process.env[name]
    if(!value || value.trim() === '')
    {
        throw new Error(`Falta la variable de entorno ${name}`)
    }
    return value;
}

// convierte el puerto del env a entero positivo //
function parsePort(value : string | undefined, fallback : number) : number
{
    if (!value) return fallback
    const port = Number(value);
    if(!Number.isInteger(port) || port <= 0)
    {
        throw new Error(`PORT inválido: ${value}`);
    }
    return port;
}

// validación del host de base de datos //
function parseDatabaseUrl (value : string) : string
{
    let url : URL
    try
    {
        url = new URL(value);
    }
    catch
    {
        throw new Error('DATABASE_URL no tiene un formato de URL válido')
    }
     if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') 
    {
        throw new Error('DATABASE_URL debe usar el protocolo postgres://')
    }
    return value
}

// parseo del secreto en base 32 caracteres de firma //
function parseSecret(value : string) : string 
{
    if (value.length < 32) {
        throw new Error('BETTER_AUTH_SECRET debe tener al menos 32 caracteres')
    }
  return value
}

// variable de ambiente //
const nodeEnv = process.env.NODE_ENV ?? 'development'

export const env = 
{
    PORT: parsePort(process.env.PORT, 3000),
    DATABASE_URL: parseDatabaseUrl(required('DATABASE_URL')),
    WEB_ORIGIN: required('WEB_ORIGIN'),
    BETTER_AUTH_SECRET : parseSecret(required('BETTER_AUTH_SECRET')),
    BETTER_AUTH_URL: required('BETTER_AUTH_URL'),
    IS_PRODUCTION: nodeEnv === 'production'
} as const