import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
    plugins : [
        inferAdditionalFields({
            // uso de role dentro de usuario
            user : {
                role : { type : ['employee', 'agent'], input : false}
            }
        })
    ]
})
