# Nasti Hinak Frame Up

Mobile-first dance education storefront for Nasti Hinak Frame Up.

## Foundation stack

- Next.js App Router + React + TypeScript
- Tailwind CSS v4
- PostgreSQL on Railway
- Prisma ORM 7 with the PostgreSQL driver adapter
- Docker multi-stage production image
- Railway deployment configuration
- English default locale with Russian fallback for Russian and Ukrainian browser preferences

This repository currently contains the Foundation stage only. Payments, authentication providers, Bunny Stream, Telegram workflows, customer management, and production business logic are intentionally not connected yet.

## Requirements

- Node.js 22.12+ (Node.js 24 LTS is also suitable)
- npm 10+
- PostgreSQL 16+ for database commands
- Docker (optional, for container builds)

## Local development

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Set `DATABASE_URL` to a PostgreSQL connection string. The web shell can start without a database; Prisma commands require a reachable database.

3. Install and generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:validate` | Validate Prisma schema |
| `npm run db:migrate` | Apply committed migrations in production |
| `npm run db:migrate:dev` | Create/apply a development migration |

## Railway deployment

1. Create a Railway project and add a PostgreSQL service.
2. Connect this GitHub repository as the application service.
3. Add the Railway-provided `DATABASE_URL` to the application service (reference the PostgreSQL service variable).
4. Railway uses the included `Dockerfile` and `railway.json`.
5. The image build generates Prisma Client. The start command runs `prisma migrate deploy` before starting Next.js.
6. Add a health check path of `/api/health` (already configured in `railway.json`).

No external paid integrations or secrets are required for the Foundation stage. Do not commit real credentials or production database URLs.

## Project structure

```text
src/
  app/                 App Router pages and API health endpoint
  components/          Shared UI components
  config/              Public application configuration
  i18n/                Locale detection and translations
  lib/                 Shared server/client utilities
  modules/              Domain module boundaries for future features
prisma/
  schema.prisma        Initial PostgreSQL data model
  migrations/          Initial migration
```

## Initial database model

The initial migration creates the minimum extensible foundation: users, external identity accounts, sessions, products, localized product content, categories, localized category content, product-category links, bundles, and bundle items. Orders, payments, access grants, feedback, and Telegram workflows will be introduced in later implementation stages.

## Security notes

- `.env` and all secret files are ignored by Git.
- The example environment file contains placeholders only.
- The initial admin role is a data model value only; no admin login or authorization is enabled yet.
- Do not expose `DATABASE_URL` or future API credentials to browser code.

## Status

Foundation scaffold — initial implementation. See the commit history for delivered files and verification status.
