function required(name : string) : string
{
    const value = process.env[name]
    if(!value || value.trim() === '')
    {
        throw new Error(`Falta la variable de entorno ${name}`)
    }
    return value;
}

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

export const env = 
{
    PORT: parsePort(process.env.PORT, 3000),
    DATABASE_URL: required('DATABASE_URL'),
    WEB_ORIGIN: required('WEB_ORIGIN')
} as const