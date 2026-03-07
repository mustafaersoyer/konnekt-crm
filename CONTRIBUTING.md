# Contributing to Relate

Thank you for your interest in contributing to Relate! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Docker & Docker Compose

### Getting Started

```bash
# Clone your fork
git clone https://github.com/<your-username>/relate-crm.git
cd relate-crm

# Install dependencies
pnpm install

# Start infrastructure (PostgreSQL, Redis, RabbitMQ, MinIO)
docker compose -f docker/docker-compose.yml up -d

# Copy environment variables
cp .env.example .env

# Run database migrations
pnpm db:push

# Seed demo data
pnpm db:seed

# Start development servers
pnpm dev
```

### Project Structure

```
relate/
├── apps/
│   ├── web/            # Next.js frontend (port 3000)
│   ├── api/            # Hono REST API (port 4000)
│   └── worker/         # Background job processors
├── packages/
│   ├── db/             # Drizzle schema + migrations
│   ├── validators/     # Zod schemas (shared)
│   ├── types/          # Shared TypeScript types
│   └── config/         # Env parsing, constants
├── docker/             # Docker configuration
├── tests/              # E2E + integration tests
└── docs/               # Architecture documentation
```

## Development Workflow

### Branch Naming

- `feature/<name>` — New features
- `fix/<name>` — Bug fixes
- `refactor/<name>` — Code refactoring
- `docs/<name>` — Documentation changes
- `test/<name>` — Adding or updating tests

### Commit Messages

Use clear, descriptive commit messages:

```
feat: add webhook delivery retry mechanism
fix: prevent duplicate contacts on concurrent creation
refactor: extract pipeline service from deal routes
docs: add API rate limiting documentation
test: add integration tests for contact endpoints
```

### Pull Request Process

1. Fork the repository and create your branch from `main`.
2. Make your changes following the code standards below.
3. Add tests for any new functionality.
4. Run the full check suite before submitting:

```bash
pnpm typecheck     # TypeScript strict checks
pnpm lint          # ESLint
pnpm test          # Unit + integration tests
pnpm test:e2e      # E2E tests (requires running services)
```

5. Open a Pull Request with a clear description of what and why.
6. Link any related issues.

## Code Standards

### General

- **TypeScript strict mode** — No `any`, no `@ts-ignore`.
- **No `console.log`** — Use the Pino logger with appropriate levels.
- **Single responsibility** — One function, one job.
- **Early returns** — Prefer over deeply nested conditionals.
- **Self-documenting code** — Comments explain *why*, not *what*.

### Backend (apps/api)

- **Feature-based modules** — Each domain has its own `routes.ts`, `service.ts`, `repository.ts`.
- **Services are framework-agnostic** — They receive plain objects, not Hono context.
- **Repositories handle all DB access** — Services never call Drizzle directly.
- **Workspace-scoped queries** — Every query filters by `workspaceId`.
- **Cursor-based pagination** — Never use OFFSET.

### Frontend (apps/web)

- **Feature-based modules** — Each domain has its own `components/` and `hooks/`.
- **Shadcn/UI primitives** — Use existing UI components.
- **React Hook Form + Zod** — For all forms.
- **React Query** — For all server state.
- **Handle all states** — Loading (skeleton), empty (CTA), error (toast).

### Testing

- **Backend**: Vitest for unit and integration tests.
- **Frontend**: Vitest + Testing Library for component tests.
- **E2E**: Playwright for end-to-end tests.
- Cover happy paths, error cases, and business rules.

## Reporting Bugs

Open an issue with:

1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Environment details (OS, Node version, browser)
5. Screenshots if applicable

## Suggesting Features

Open an issue with the `feature` label. Include:

1. Problem description — What are you trying to solve?
2. Proposed solution — How should it work?
3. Alternatives considered — What else did you think about?

## License

By contributing to Relate, you agree that your contributions will be licensed under the [AGPL-3.0 License](LICENSE).
