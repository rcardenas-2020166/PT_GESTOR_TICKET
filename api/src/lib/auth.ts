import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '../db'
import * as schema from '../db/schema'
import { env } from './env'

export const auth = betterAuth({
    database : drizzleAdapter(db, {provider : 'pg', schema}),
    secret : env.BETTER_AUTH_SECRET,
    baseURL : env.BETTER_AUTH_URL,
    basePath : '/api/auth',
    trustedOrigins : [env.WEB_ORIGIN],
    emailAndPassword : {
        enabled : true,
        minPasswordLength : 8,
        maxPasswordLength : 128
    },

    user : {
        additionalFields : {
            role : {
                type : ['employee', 'agent'],
                required : false,
                defaultValue : 'employee',
                // elegir rol al momento del registro
                input : false
            }
        }
    }
});