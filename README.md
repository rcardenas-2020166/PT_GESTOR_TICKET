# Sistema Gestor de Tickets

Aplicación para gestionar solicitudes de soporte técnico. 
Los empleados reportan problemas, los agentes de soporte los toman, les dan seguimiento hasta resolverlos y el equipo consulta un dashboard con métricas clave.

## Contenido

1. [Stack](#stack)
2. [Instalación y ejecución](#instalación-y-ejecución)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Decisiones técnicas](#decisiones-técnicas)
5. [Bonus](#bonus)

---

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Bun 1.4 |
| API | Hono 4 |
| Base de datos | PostgreSQL 16 + Drizzle ORM 0.45 (migraciones con drizzle-kit) |
| Autenticación | Better Auth 1.7 (email y contraseña, sesión por cookie) |
| Validación | Zod 4 + `@hono/zod-validator` (API y formularios del frontend) |
| Frontend | React 19 + Vite 8 + TanStack Router 1 (rutas por archivos) |
| Estilos | Tailwind CSS 4 |

## Instalación y ejecución

Hay dos formas de levantar el proyecto: **todo con Docker** (lo más rápido para probarlo) o **en modo desarrollo**, con la base en Docker y el API y el frontend con Bun.

### Opción A: todo con Docker

Requisito: [Docker](https://www.docker.com/).

```bash
cp .env.example .env
```

En el `.env` de la raíz, cambia `BETTER_AUTH_SECRET` por una cadena aleatoria de 32+ caracteres. El resto de los valores ya funcionan.

```bash
docker compose -f docker-compose.full.yml up -d --build
docker compose -f docker-compose.full.yml exec api bun run db:seed   # usuarios demo y tickets de ejemplo
```

La aplicación queda en **http://localhost:8080**. Levanta tres contenedores:

- **db**: PostgreSQL 16 con las credenciales del `.env`.
- **api**: al arrancar aplica las migraciones y levanta el servidor. Espera a que la base acepte conexiones gracias al *healthcheck* de `db`.
- **web**: el frontend compilado, servido con Nginx, que además redirige `/api` al contenedor del API. Así el navegador ve un solo origen y la cookie de sesión funciona igual que en desarrollo.

Para apagarlo: `docker compose -f docker-compose.full.yml down`.

### Opción B: desarrollo local

Requisitos: [Bun](https://bun.sh) 1.x y [Docker](https://www.docker.com/) (o un PostgreSQL 16 local).

**1. Base de datos**

```bash
cp .env.example .env
docker compose up -d
```

Levanta PostgreSQL en `localhost:5432` con las credenciales del `.env` de la raíz (por defecto: usuario `postgres`, contraseña `postgres`, base `system_ticket_db`). Si falta alguna variable, Docker se detiene con un mensaje indicando cuál.

Si prefieres otras credenciales, cámbialas en el `.env` **antes** del primer `docker compose up` (PostgreSQL solo las lee al crear la base). El API se conecta con esos mismos datos, así que el `DATABASE_URL` del paso 2 debe coincidir:

```
postgres://POSTGRES_USER:POSTGRES_PASSWORD@localhost:5432/POSTGRES_DB
```

**2. API** (`http://localhost:3000`)

```bash
cd api
bun install
cp .env.example .env
```

La plantilla ya trae valores que funcionan con la base del paso 1; solo cambia `BETTER_AUTH_SECRET` por uno propio:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/system_ticket_db` |
| `WEB_ORIGIN` | `http://localhost:5173` |
| `BETTER_AUTH_URL` | `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | cadena aleatoria de 32+ caracteres (`bun -e "console.log(crypto.randomUUID() + crypto.randomUUID())"`) |
| `SEED_PASSWORD` | contraseña de los usuarios demo, p. ej. `Demo12345` |

```bash
bun run db:migrate    # crea las tablas
bun run db:seed       # crea usuarios demo y tickets de ejemplo
bun run dev
```

**3. Frontend** (`http://localhost:5173`)

```bash
cd web
bun install
bun run dev
```

**4. Tests del API**

```bash
cd api
bun run test
```

Usan una base de datos aparte (`TEST_DATABASE_URL`, por defecto `system_ticket_test`), que se crea y se migra sola, así que nunca tocan la base de desarrollo. Solo necesitan la base de Docker levantada.

**Usuarios demo** (contraseña: el valor de `SEED_PASSWORD`):

| Rol | Correo |
|---|---|
| Agente | `agente@example.com` |
| Agente | `agente2@example.com` |
| Empleado | `empleado@example.com` |
| Empleado | `empleado2@example.com` |

El seed también crea 10 tickets de ejemplo en todos los estados, con comentarios e historial, para que el listado y el dashboard tengan datos desde el inicio. Se puede correr varias veces sin duplicar nada.

Quien se registra en `/register` siempre queda como empleado.

## Estructura del proyecto

```
api/src/
├── db/schema/      tablas, enums y relaciones (Drizzle)
├── domain/         reglas de negocio puras (transiciones de estado)
├── middleware/     sesión, rol y validación con zod
├── validators/     schemas de zod por recurso
├── services/       lógica de negocio y consultas
├── routes/         endpoints: validan y delegan al servicio
└── lib/            Better Auth, variables de entorno, errores

web/src/
├── routes/         rutas de TanStack Router (la carpeta es el mapa de URLs)
├── features/       código por dominio: auth, tickets, dashboard
├── components/     UI compartida (layout, botones, campos)
└── lib/            cliente HTTP, cliente de auth, formato de fechas
```

Las migraciones están en `api/drizzle/`. Los archivos de Docker son `docker-compose.full.yml` (toda la aplicación), `docker-compose.yml` (solo la base, para desarrollo), `api/Dockerfile`, `web/Dockerfile` y `web/nginx.conf`.

## Decisiones técnicas

### Organización del código

**API en capas: rutas → servicios → base de datos.** Cada capa tiene una sola responsabilidad:

```
petición → middleware (sesión, rol, validación) → ruta → servicio → Drizzle → PostgreSQL
```

- **Rutas** (`routes/`): reciben la petición, validan con zod y llaman al servicio. No contienen reglas de negocio. Se escriben directamente en Hono, sin "controllers", porque así se conserva la inferencia de tipos del contexto.
- **Middleware** (`middleware/`): `requireAuth` obtiene el usuario de la sesión, `requireRole` restringe por rol y `validate` aplica el schema de zod. Se reutilizan en todas las rutas.
- **Servicios** (`services/`): aplican las reglas (quién puede ver o modificar qué, transiciones de estado, transacciones) y hacen las consultas. Un servicio por recurso: tickets, comentarios, usuarios y dashboard.
- **Dominio** (`domain/`): reglas puras que no dependen de Hono ni de la base, como el flujo de estados. Se pueden probar de forma aislada.
- **Errores consistentes:** cualquier regla incumplida lanza un `AppError` y un único `onError` en `app.ts` responde siempre `{ error: { code, message, details? } }` con el código HTTP correcto (400 datos inválidos, 401 sin sesión, 403 sin permiso, 404 no existe, 409 conflicto con el estado actual, 422 valor no aceptable). En los errores de validación, `details` trae un mensaje por campo.
- **Validación con zod en API y frontend:** el API valida cada body, query y parámetro; el frontend usa las mismas reglas para avisar antes de enviar, pero el API sigue siendo la fuente de verdad. Los enums de Drizzle alimentan los validadores, así que una categoría nueva se agrega en un solo lugar.

**Frontend organizado por funcionalidad.** El código se agrupa por dominio y no por tipo de archivo:

```
ruta (routes/) → loader → función del feature (features/*/…-api.ts) → apiFetch (lib/api.ts) → /api
```

- **`features/<dominio>/`** (auth, tickets, dashboard) contiene todo lo de ese dominio:
  - `*-api.ts`: funciones que llaman al API (`fetchTickets`, `createTicket`, `assignTicket`…). Ningún componente hace `fetch` directamente.
  - `types.ts`: tipos que reflejan las respuestas del API; son el contrato entre la lógica y la interfaz.
  - `*-schema(s).ts`: schemas de zod de los formularios, con las mismas reglas del API.
  - `components/`: componentes del dominio que reciben todo por props y no conocen el API.
- **`components/`**: UI compartida y sin lógica de negocio (layout, botones, campos de formulario, estados vacío y de error).
- **`lib/`**: infraestructura. `api.ts` centraliza las llamadas HTTP: envía la cookie de sesión (`credentials: 'include'`) y convierte cualquier error del API en un `ApiError` con su código, mensaje y detalle por campo, para que todas las pantallas manejen los errores igual.
- **`routes/`**: rutas por archivos de TanStack Router. Cada ruta solo declara su guard (`beforeLoad`), su carga de datos (`loader`) y qué pintar en cada estado (`pendingComponent`, `errorComponent`, `component`). Las rutas privadas cuelgan del layout `_app`, cuyo guard protege a todas de una vez y deja el usuario en el contexto del router.
- **Estado:** los datos del servidor los maneja el router (no hay `useEffect` para cargar datos); después de una acción se llama a `router.invalidate()` para recargar. `useState` queda solo para estado de la interfaz: formularios, botones ocupados y errores de una acción.
- **`config/navigation.ts`**: única fuente del menú; el sidebar y los títulos de las páginas leen de ahí.
- **Tema claro y oscuro** con variables CSS mapeadas a tokens de Tailwind (`bg-surface`, `text-strong`…), así los componentes no repiten colores por modo.
- Imports con el alias `@/` para no depender de rutas relativas largas.

### Modelo de datos

| Tabla | Campos principales |
|---|---|
| `user` | datos de Better Auth + `role` (`employee` \| `agent`) |
| `ticket` | `title`, `description`, `category`, `priority`, `status`, `created_by`, `assigned_to` (nullable), `created_at`, `updated_at`, `resolved_at` (nullable) |
| `comment` | `ticket_id`, `user_id`, `content`, `created_at` |
| `ticket_status_history` | `ticket_id`, `changed_by`, `from_status` (nullable), `to_status`, `changed_at` |

- **Autenticación delegada:** `session`, `account` y `verification` son tablas de Better Auth. La contraseña (hash) se guarda en `account`, no en `user`, como define la librería.
- **Enums de PostgreSQL** para rol, categoría, prioridad y estado, en lugar de texto libre: la base rechaza valores inválidos aunque se escriba por fuera del API. Los mismos enums generan los tipos de TypeScript y las validaciones de zod.
- **Identificadores UUID** para tickets, comentarios e historial: no revelan cuántos registros hay ni permiten adivinar IDs.
- **Claves foráneas pensadas para no perder trazabilidad:**
  - `restrict`: no se puede borrar un usuario que creó tickets, comentó o cambió estados.
  - `cascade`: si se borra un ticket, se borran sus comentarios y su historial, que no tienen sentido solos.
  - `set null`: si se borra el agente asignado, el ticket queda sin asignar en lugar de desaparecer.
- **Historial de estados** como tabla propia: cada cambio guarda quién, cuándo y de qué estado a cuál. La creación del ticket también se registra (`from_status` nulo → `open`), así el historial está completo desde el inicio.
- **`resolved_at` lo llena el servidor** al pasar a resuelto y se conserva al cerrar; con él se calcula el tiempo de resolución del dashboard.
- **Índices** en `status`, `created_by`, `assigned_to` y `created_at` (filtros del listado y del dashboard), y compuestos en `(ticket_id, created_at)` y `(ticket_id, changed_at)` para traer los comentarios y el historial de un ticket ya ordenados.
- **Nombres de tablas en singular** (`user`, `ticket`, `comment`), igual que las que crea Better Auth; las relaciones que devuelven colecciones van en plural (`comments`, `statusHistory`).
- **Migraciones versionadas** en `api/drizzle/`, una por cambio y con nombre descriptivo. Los renombrados se hicieron con `RENAME` para conservar los datos.

### Reglas de negocio y permisos

- **Flujo de estados** `open → in_progress → resolved → closed`, sin saltos ni retrocesos (409 si no se respeta). Al pasar a `resolved`, el servidor llena `resolved_at`. El cambio se hace en una transacción con su historial, y el `UPDATE` incluye el estado actual para que dos cambios simultáneos no se pisen.
- **Empleado:** crea tickets, y ve y comenta solo los suyos. **Agente:** ve todos, asigna, cambia el estado (solo si está asignado a él), comenta los que tiene asignados y ve el dashboard. **Un ticket solo lo edita quien lo creó, y solo mientras está abierto:** una vez que el agente lo empieza a trabajar, sus datos ya no cambian.
- **El rol nunca lo elige el cliente:** al registrarse se ignora y en cada petición se lee de la base de datos.
- Un ticket ajeno responde **404, no 403**, para no revelar qué tickets existen.
- **Permisos en tres capas:** el API (la seguridad real), guards en el `beforeLoad` de las rutas que redirigen antes de cargar la pantalla, y el menú, que solo muestra lo que el usuario puede usar.
- **Dashboard solo para agentes:** es la vista del equipo de soporte. Cada rol entra a su pantalla de inicio: los agentes al dashboard y los empleados a sus tickets.

### Autenticación

Better Auth con sesión en cookie `HttpOnly`: JavaScript no puede leer el token y el API lo valida en cada petición contra la tabla `session`. En desarrollo, Vite redirige `/api` al puerto 3000, así frontend y API comparten origen y la cookie viaja sin configurar CORS con credenciales. En Docker ese papel lo cumple Nginx, como lo haría un reverse proxy en producción.

### Dashboard

Las métricas se calculan con agregaciones de SQL (`GROUP BY`, `avg`) en `dashboard.service.ts`, en lugar de traer los tickets al API y contarlos en código, y las consultas se ejecutan en paralelo con `Promise.all`.

## Bonus

- **Historial de cambios de estado:** cada cambio guarda quién lo hizo, cuándo y de qué estado a cuál; se muestra como línea de tiempo en el detalle del ticket.
- **Seed script:** `bun run db:seed` crea usuarios demo de ambos roles y tickets de ejemplo en todos los estados, con comentarios e historial. Es idempotente: se puede correr varias veces sin duplicar datos.
- **Paginación** del listado de tickets en el API y en el frontend. El API devuelve `{ data, pagination }` con el total de resultados, contado con los mismos filtros del listado, y ordena por fecha y `id` para que ningún ticket se repita ni se pierda entre páginas. En el frontend, la página vive en la URL junto con los filtros y vuelve a la primera al cambiar un filtro.
- **Búsqueda por texto** en título o descripción, sin distinguir mayúsculas y combinable con los filtros y la paginación. El campo espera a que el usuario deje de escribir antes de buscar, y los caracteres `%` y `_` se buscan como texto, no como comodines.
- **Notificaciones (toasts)** al crear, asignar, cambiar de estado o comentar un ticket.
- **Tests de integración del API** (`api/test/`) para los endpoints críticos: crear ticket (validación, estado inicial e historial), asignar agente (solo agentes, y solo a otro agente) y cambiar estado (transiciones válidas, `resolved_at` automático e historial). Llaman al API con `app.request()` de Hono, sin levantar el servidor, contra una base de prueba que `test/setup.ts` crea y migra antes de correrlos.
- **Docker Compose** de toda la aplicación (base de datos, API y frontend con Nginx) con un solo comando, y otro solo con la base para desarrollar. Las credenciales se toman del `.env`.
