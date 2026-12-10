import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import { z } from 'zod'
import { validationError } from '../lib/error'

/// aqui configuro los errores del zod pero en español
z.config(z.locales.es())

// valida json y query params
export const validate = <Target extends keyof ValidationTargets, Schema extends z.ZodType>(
    target : Target,
    schema : Schema
) =>
    zValidator(target, schema, (result) => {
        if (!result.success) {
            throw validationError(
                result.error.issues.map((issue) => ({
                    field : issue.path.join('.') || target,
                    message : issue.message,
                }))
            )
        }
    })