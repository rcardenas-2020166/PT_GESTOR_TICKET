import postgres from 'postgres'

const testDatabaseUrl =
    process.env.TEST_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/system_ticket_test'

process.env.DATABASE_URL = testDatabaseUrl
process.env.WEB_ORIGIN ??= 'http://localhost:5173'
process.env.BETTER_AUTH_URL ??= 'http://localhost:3000'
process.env.BETTER_AUTH_SECRET ??= 'secreto-solo-para-los-tests-de-integracion'

// crea la base de prueba si todavía no existe //
const url = new URL(testDatabaseUrl)
const databaseName = url.pathname.slice(1)
url.pathname = '/postgres'
const admin = postgres(url.toString(), { max: 1, onnotice: () => {} })
const [exists] = await admin`select 1 from pg_database where datname = ${databaseName}`
if (!exists) await admin.unsafe(`create database "${databaseName}"`)
await admin.end()

const { migrate } = await import('drizzle-orm/postgres-js/migrator')
const { db } = await import('../src/db')
await migrate(db, { migrationsFolder: './drizzle' })