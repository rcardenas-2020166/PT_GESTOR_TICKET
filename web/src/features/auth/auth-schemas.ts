import { z } from 'zod'

// mismas reglas que el servidor //
export const MIN_PASSWORD_LENGTH = 8

export const loginSchema = z.object({
    email : z.email('Escribe un correo electrónico válido.'),
    password : z.string().min(1, 'Escribe tu contraseña.')
})


export const registerSchema = z.object({
    name : z.string().trim().min(2, 'Escribe tu nombre completo.'),
    email : z.email('El correo no es válido. Usa un dominio completo (ej. nombre@empresa.com).'),
    password : z.string()
    .min(MIN_PASSWORD_LENGTH, `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`),
    confirmPassword : z.string()
})
.refine((data) => data.password === data.confirmPassword, {
    message : 'Las contraseñas no coinciden.',
    path : ['confirmPassword']
})

// primer error
export function getFirstIssueMessage(error : z.ZodError)
{
    return error.issues[0]?.message ?? 'Revisa los datos del formulario.'
}