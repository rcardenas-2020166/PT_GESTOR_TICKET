import { defineConfig } from 'drizzle-kit'

const url = process.env.DATABASE_URL
if (!url) {
  throw new Error('Falta la variable de entorno DATABASE_URL')
}

export default defineConfig({
    dialect: 'postgresql',
    schema : './src/db/schema/index.ts',
    out : 'drizzle',
    dbCredentials: { url },
    strict : true,
    verbose : true
})