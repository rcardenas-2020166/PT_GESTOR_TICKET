# API BUN HONO APLICAR MIGRACIONES AL ARRANCAR
FROM oven/bun:1
WORKDIR /app

# DEPENDENCIAS
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

EXPOSE 3000
CMD ["sh", "-c", "bun run db:migrate && bun run src/index.ts"]