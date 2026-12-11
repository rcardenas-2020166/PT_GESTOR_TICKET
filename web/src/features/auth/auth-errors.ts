import type {authClient } from '@/lib/auth-client'
import { MIN_PASSWORD_LENGTH } from './auth-schemas'

// CODIGOS DE BETTER //
type AuthErrorCode = keyof typeof authClient.$ERROR_CODES

const messagesByCode : Partial<Record<AuthErrorCode, string>> = {
    INVALID_EMAIL_OR_PASSWORD: 'Correo o contraseña incorrectos.',
    USER_ALREADY_EXISTS: 'Ya existe una cuenta con ese correo.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya existe una cuenta con ese correo.',
    PASSWORD_TOO_SHORT: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    PASSWORD_TOO_LONG: 'La contraseña es demasiado larga.',
    INVALID_EMAIL: 'El correo no es válido.',
    VALIDATION_ERROR: 'Revisa los datos del formulario.',
    FAILED_TO_CREATE_USER: 'No pudimos crear tu cuenta. Inténtalo de nuevo.',
    FAILED_TO_CREATE_SESSION: 'No pudimos iniciar tu sesión. Inténtalo de nuevo.',
}

type AuthError = { status: number; code?: string }

const fieldByCode : Partial<Record<AuthErrorCode, 'email' | 'password'>> = {
    USER_ALREADY_EXISTS: 'email',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'email',
    INVALID_EMAIL: 'email',
    PASSWORD_TOO_SHORT: 'password',
    PASSWORD_TOO_LONG: 'password',
}

export function getAuthErrorField(error: AuthError) {
  return error.code ? fieldByCode[error.code as AuthErrorCode] : undefined
}

export function getAuthErrorMessage(error: AuthError) {
  const message = error.code ? messagesByCode[error.code as AuthErrorCode] : undefined
  if (message) return message

  // respaldo por código HTTP para lo que no tenga un código conocido //
  if (error.status === 429) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  if (error.status >= 500) return 'El servidor no está disponible. Inténtalo más tarde.'
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}