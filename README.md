# Relate

Open-source CRM for modern teams. Manage contacts, companies, deals, tasks, tickets, and automations — all in one place.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, Tailwind CSS v4, Shadcn/UI |
| Backend | Hono, @hono/zod-openapi, Drizzle ORM |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Queue | RabbitMQ |
| Storage | MinIO (S3-compatible) |
| Monorepo | Turborepo, pnpm workspaces |
| Testing | Vitest, Playwright |

## Project Structure

```
relate/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # Hono REST API
│   └── worker/       # Background job processors
├── packages/
│   ├── db/           # Drizzle schema + client
│   ├── validators/   # Zod schemas (shared)
│   ├── types/        # Shared TypeScript types
│   └── config/       # Env parsing, constants
├── docker/           # Dockerfiles + compose
├── tests/            # E2E + integration tests
└── docs/             # Architecture docs
```

## Prerequisites

- Node.js >= 20
- pnpm >= 9
- Docker & Docker Compose

## Quick Start

```bash
# Clone the repository
git clone https://github.com/[username]/relate.git
cd relate

# Install dependencies
pnpm install

# Start infrastructure (PostgreSQL, Redis, RabbitMQ, MinIO)
docker compose -f docker/docker-compose.yml up -d

# Copy environment variables
cp .env.example .env

# Run database migrations
pnpm db:push

# Start development servers
pnpm dev
```

This starts:
- **Frontend** at http://localhost:3000
- **API** at http://localhost:4000
- **API Docs** at http://localhost:4000/api/docs

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm dev:web` | Start frontend only |
| `pnpm dev:api` | Start API only |
| `pnpm build` | Build all apps |
| `pnpm typecheck` | Type-check all packages |
| `pnpm lint` | Lint all packages |
| `pnpm test` | Run unit + integration tests |
| `pnpm test:e2e` | Run Playwright E2E tests |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:studio` | Open Drizzle Studio |

## Architecture

Relate uses a **feature-based monorepo** architecture. Each domain (contacts, deals, tasks, etc.) is a self-contained module with its own routes, service, and repository on the backend, and its own components, hooks, and stores on the frontend.

For full architecture documentation, see [`docs/04-architecture.md`](docs/04-architecture.md).

## License

[MIT](LICENSE)
