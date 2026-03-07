<div align="center">

# Konnekt

### The Open-Source CRM Built for Modern Teams

Contacts, companies, deals, tasks, tickets, automations, and analytics — everything your team needs, nothing you don't.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js_15-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Hono](https://img.shields.io/badge/Hono-E36002?logo=hono&logoColor=white)](https://hono.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Quick Start](#-quick-start) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Architecture](#-architecture) · [Engineering](#-engineering-practices) · [API Docs](#-api) · [Contributing](#-contributing)

</div>

---

## Why Konnekt?

Most CRMs are bloated, expensive, and lock your data behind proprietary walls. Konnekt is different:

- **Self-hosted & open-source** — Your data stays on your servers. No per-seat pricing, no vendor lock-in, no limits.
- **Modern stack** — Built with Next.js 15, React 19, and Hono. Fast to use, fast to develop on.
- **Developer-friendly** — REST API with OpenAPI docs, webhooks, API keys, and a clean codebase you can actually read.
- **Production-ready** — Security headers, Redis caching, distributed rate limiting, real-time updates, full observability, and comprehensive test coverage.
- **Enterprise-grade** — i18n, WCAG 2.1 AA accessibility, Kubernetes-ready, CI/CD pipelines, and structured logging.

---

## Features

### Contact & Company Management

Full-featured contact and company database with custom fields, tags, and smart filtering. Link contacts to companies, track every interaction, and never lose context.

- Rich contact profiles with activity timelines
- Company records with linked contacts and deals
- Custom fields (text, number, date, select, and more)
- Advanced filtering, sorting, and search
- CSV import & export

### Deal Pipeline & Kanban

Visual deal management with drag-and-drop Kanban boards. Customize your pipeline stages, track deal values, and forecast revenue.

- Drag-and-drop Kanban board
- Customizable pipeline stages with colors and win probability
- Multiple pipeline support
- Deal value tracking with multi-currency support
- Won/Lost tracking with close reasons
- List and board views

### Task Management

Keep your team aligned with built-in task management. Assign tasks, set priorities, track deadlines, and link tasks to contacts, companies, or deals.

- Priority levels: Low, Medium, High, Urgent
- Status workflow: To Do → In Progress → Done
- "My Tasks" personal view
- Overdue task highlighting
- Link tasks to any CRM record

### Ticket System

A lightweight helpdesk built right into your CRM. No need for a separate support tool.

- Status workflow: Open → In Progress → Waiting → Resolved → Closed
- Priority-based triage
- Internal team comments
- Link tickets to contacts and companies
- Filter by status, priority, or assignee

### Automations

Eliminate repetitive work with event-driven automations. Define triggers, set conditions, and let Konnekt handle the rest.

- **Triggers**: Deal stage changed, Contact created, Ticket created, Task overdue
- **Conditions**: equals, contains, greater than, is empty, and more
- **Actions**: Send email, Create task, Update field, Send webhook, Assign owner
- Step-by-step visual builder
- Execution logs for debugging

### Analytics Dashboard

Real-time insights into your sales and support performance. No external BI tool needed.

- Pipeline funnel visualization
- Revenue over time charts (7d / 30d / 90d / 12m)
- Won vs Lost vs Open deal ratios
- Ticket breakdown by status and priority
- KPI cards: pipeline value, revenue, contacts, open tasks, overdue tasks, open tickets
- Upcoming tasks and recent activity widgets
- Redis-cached aggregations for sub-second response times

### Full-Text Search

Search across contacts, companies, and deals with PostgreSQL native full-text search.

- `to_tsvector` / `plainto_tsquery` with relevance ranking (`ts_rank`)
- ILIKE fallback for partial matches
- Results grouped by entity type
- Redis-cached queries (30s TTL)

### Command Palette (Cmd+K)

Power-user navigation with a global command palette.

- Quick navigation to any page
- Action commands (Create Contact, Create Deal, etc.)
- Fuzzy search filtering
- Full keyboard navigation (Arrow keys, Enter, Escape)

### Real-Time Updates (SSE)

Collaborative CRM experience with Server-Sent Events.

- Live updates when deals, contacts, tasks, or tickets change
- Workspace-scoped connections
- Automatic React Query cache invalidation
- Exponential backoff reconnection (1s → 30s max)
- 30-second heartbeat keep-alive

### In-App Notification Center

Never miss an update with the built-in notification system.

- Bell icon with unread count badge
- Notification types: deal, task, ticket, contact
- Mark as read / mark all as read
- Relative timestamps

### Email & Templates

Send emails directly from contact and deal pages. Create reusable templates with dynamic variables.

- Variable placeholders: `{{contact.name}}`, `{{deal.value}}`, etc.
- Workspace-level SMTP configuration
- Email sending history and logs
- Template management

### File Uploads

S3-compatible file storage powered by MinIO.

- Upload via multipart form data
- File type validation (images + documents)
- Size limits (configurable, default 10MB)
- Presigned download URLs
- Workspace-scoped storage paths

### Webhooks & API

Integrate Konnekt with any tool in your stack. Built for developers who want full control.

- REST API with OpenAPI/Swagger documentation
- API key authentication
- Webhook subscriptions for all CRM events
- HMAC-SHA256 signature verification
- Delivery with retry (exponential backoff, dead letter queue)
- Distributed rate limiting with Redis sliding window
- Cursor-based pagination

### Workspace & Team

Multi-workspace support with role-based access control.

- Google OAuth + email/password authentication
- Roles: Owner, Admin, Member, Viewer
- Email-based team invitations
- Workspace settings: name, logo, timezone, currency
- Audit logs for compliance

### Internationalization (i18n)

Multi-language support built in from day one.

- English and Turkish out of the box
- Cookie-based locale detection (no URL prefix changes)
- `Accept-Language` header fallback
- In-app language switcher
- Powered by `next-intl` v4

---

## Tech Stack

| Layer | Technology |
|:------|:-----------|
| **Frontend** | Next.js 15, React 19, Tailwind CSS v4, Shadcn/UI, Zustand, React Query, Recharts, Tiptap, dnd-kit, next-intl |
| **Backend** | Hono, @hono/zod-openapi, Drizzle ORM, Pino (structured logging) |
| **Database** | PostgreSQL 16 (with full-text search via `tsvector`) |
| **Cache** | Redis 7 (analytics caching, rate limiting, search cache) |
| **Queue** | RabbitMQ (email delivery, webhook dispatch, automation events) |
| **Storage** | MinIO (S3-compatible file uploads) |
| **Real-time** | Server-Sent Events (SSE) |
| **Monorepo** | Turborepo, pnpm workspaces |
| **Testing** | Vitest (unit + integration), Playwright (E2E) |
| **CI/CD** | GitHub Actions (lint, typecheck, test, E2E, coverage, Docker build + push) |
| **Deploy** | Docker (multi-stage builds), Kubernetes manifests, Kustomize |
| **Observability** | Sentry (error tracking), Pino (JSON logging), request ID tracing |

---

## Architecture

Konnekt uses a **feature-based monorepo** architecture. Each domain (contacts, deals, tasks, etc.) is a self-contained module with its own routes, service layer, and repository on the backend — and its own components, hooks, and stores on the frontend.

```
konnekt/
├── apps/
│   ├── web/            # Next.js frontend
│   ├── api/            # Hono REST API
│   └── worker/         # Background job processors (email, webhooks)
├── packages/
│   ├── db/             # Drizzle schema + migrations + seed
│   ├── validators/     # Zod schemas (shared between frontend & backend)
│   ├── types/          # Shared TypeScript types
│   └── config/         # Env parsing, constants
├── docker/             # Dockerfiles + docker-compose (dev & prod)
├── k8s/                # Kubernetes manifests + Kustomize
├── tests/              # E2E + integration tests
└── docs/               # Architecture documentation
```

### Backend Architecture (3-Layer)

Every feature follows a strict **Routes → Service → Repository** pattern:

- **Routes** — Thin HTTP handlers. Validate input (Zod), call service, return response. No business logic.
- **Service** — Framework-agnostic business logic. Receives plain objects, throws custom errors, publishes events to RabbitMQ.
- **Repository** — All database access. Workspace-scoped queries, cursor-based pagination, soft deletes.

```
apps/api/src/features/<domain>/
├── <domain>.routes.ts        # Hono + Zod OpenAPI route definitions
├── <domain>.service.ts       # Business logic (testable, framework-agnostic)
├── <domain>.repository.ts    # Drizzle queries (workspace-scoped)
└── <domain>.service.test.ts  # Unit tests (mocked repository)
```

### Frontend Architecture

- **Feature modules** — Each domain has its own `components/`, `hooks/` directories
- **Server state** — React Query with optimistic updates for mutations
- **UI state** — Zustand stores
- **Forms** — React Hook Form + Zod resolver (shared schemas from `@konnekt/validators`)
- **Virtualized lists** — `@tanstack/react-virtual` for 1000+ row performance

For detailed architecture documentation, see [`docs/04-architecture.md`](docs/04-architecture.md).

---

## Engineering Practices

### Security

- **HttpOnly cookie auth** — Session tokens stored in HttpOnly, Secure, SameSite=Lax cookies (not localStorage). Immune to XSS token theft. Bearer header still supported for API key / programmatic access.
- **Security headers** — CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Permissions-Policy, Referrer-Policy
- **Distributed rate limiting** — Redis sliding window (ZSET) with `X-RateLimit-*` response headers and fail-open fallback
- **Multi-tenant isolation** — Every database query scoped by `workspaceId` from auth context (never from user input)
- **Input validation** — Zod schemas at every layer (route, service, form)
- **API key hashing** — SHA-256 before storage, prefix-only in plain text
- **Webhook signatures** — HMAC-SHA256 for payload verification
- **CORS** — Origin-restricted to configured `WEB_URL`

### Performance

- **Redis caching** — Analytics aggregations (30s–300s TTL), search results (30s TTL), with `buildCacheKey()` pattern and graceful cache failure
- **Cursor-based pagination** — No OFFSET queries; fetch `limit+1` to detect `hasMore`
- **Batch database operations** — Multi-row inserts (e.g. pipeline stages) and SQL-level array merges (e.g. tag updates) instead of N+1 loops
- **Virtualized rendering** — `@tanstack/react-virtual` auto-activates for lists with 50+ rows
- **Optimistic updates** — React Query `onMutate` for instant UI feedback on mutations, automatic rollback on error
- **Parallel queries** — `Promise.all` for multi-entity searches, analytics dashboard aggregations
- **Connection pooling** — Drizzle ORM with PostgreSQL connection pool

### Background Processing

- **RabbitMQ workers** — Dedicated worker process with email and webhook job handlers
- **Dead letter queues** — Failed jobs routed to DLX after max retries for inspection
- **Retry with backoff** — Configurable max retries with exponential backoff
- **Graceful shutdown** — SIGINT/SIGTERM handlers for clean channel/connection closure
- **Idempotent jobs** — Workers designed for safe re-processing

### Accessibility (WCAG 2.1 AA)

- **Semantic HTML** — `<nav>`, `<main>`, `<ol>/<li>` breadcrumbs, `role="dialog"`, `role="table"`
- **ARIA attributes** — `aria-current="page"`, `aria-label`, `aria-sort`, `aria-modal`, `aria-describedby`
- **Focus management** — Focus trap in dialogs/modals, skip-to-content link, auto-focus on open
- **Keyboard navigation** — Full keyboard support for command palette, dialogs, data tables
- **Screen reader support** — Descriptive labels, hidden text, proper heading hierarchy

### Observability

- **Structured logging** — Pino JSON logger with request ID correlation across all services
- **Request tracing** — `X-Request-Id` header propagated through middleware chain
- **Error tracking** — Sentry integration (conditional, works with or without `@sentry/node`)
- **Health checks** — `GET /api/health` for container orchestration probes
- **Audit logs** — All sensitive operations recorded with user, action, and timestamp

### Testing Strategy

| Layer | Framework | Coverage |
|:------|:----------|:---------|
| **Unit tests** | Vitest | 13 service tests (API) + 28 component tests (Web) + 19 worker tests |
| **Integration tests** | Vitest + Hono `app.request()` | 56 test cases across contacts, companies, deals, auth |
| **E2E tests** | Playwright | 7 spec files: auth, contacts, companies, deals, tasks, settings, navigation |
| **CI** | GitHub Actions | Typecheck → Lint → Unit tests (with coverage) → E2E (with Playwright + service containers) |

### DevOps & Deployment

- **Docker** — Multi-stage builds for API, Web, Worker (`docker/Dockerfile.*`)
- **Docker Compose** — Development (`docker-compose.yml`) and production (`docker-compose.prod.yml`) with all services
- **Kubernetes** — Deployment, Service, Ingress, ConfigMap, Secret manifests with Kustomize
- **CI pipeline** — GitHub Actions: typecheck, lint, test with coverage, E2E with Playwright
- **CD pipeline** — Docker image build + push to GitHub Container Registry (GHCR) with semver tagging
- **Dependency management** — Dependabot with weekly scans and grouped minor/patch updates
- **Code quality** — ESLint + Prettier config, Husky pre-commit hooks with lint-staged
- **Database seeding** — `pnpm --filter @konnekt/db seed` for demo data (20 contacts, 10 companies, 15 deals, and more)

---

## Quick Start

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Docker & Docker Compose

### Setup

```bash
# Clone the repository
git clone https://github.com/mustafaersoy/konnekt.git
cd konnekt

# Install dependencies
pnpm install

# Start infrastructure (PostgreSQL, Redis, RabbitMQ, MinIO)
docker compose -f docker/docker-compose.yml up -d

# Copy environment variables
cp .env.example .env

# Run database migrations
pnpm db:push

# Seed demo data (optional)
pnpm --filter @konnekt/db seed

# Start development servers
pnpm dev
```

This starts:

| Service | URL |
|:--------|:----|
| Frontend | http://localhost:3000 |
| API | http://localhost:4000 |
| API Docs (Swagger) | http://localhost:4000/api/docs |
| Mailpit (email testing) | http://localhost:8025 |
| RabbitMQ Management | http://localhost:15672 |
| MinIO Console | http://localhost:9001 |

### Production Deployment

```bash
# Build and run everything with Docker
docker compose -f docker/docker-compose.prod.yml up -d

# Or deploy to Kubernetes
kubectl apply -k k8s/
```

### Available Scripts

| Command | Description |
|:--------|:------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm dev:web` | Start frontend only |
| `pnpm dev:api` | Start API only |
| `pnpm build` | Build all apps for production |
| `pnpm typecheck` | Type-check all packages |
| `pnpm lint` | Lint all packages |
| `pnpm test` | Run unit + integration tests |
| `pnpm test:e2e` | Run Playwright E2E tests |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:studio` | Open Drizzle Studio (database GUI) |
| `pnpm --filter @konnekt/db seed` | Seed demo data |

---

## API

Konnekt exposes a fully documented REST API under `/api/v1`. Authentication is handled via API keys (`X-API-Key` header) or Bearer tokens.

| Endpoint | Description |
|:---------|:------------|
| `/api/v1/auth` | Authentication & sessions |
| `/api/v1/workspaces` | Workspace management |
| `/api/v1/contacts` | Contact CRUD & search |
| `/api/v1/companies` | Company CRUD & search |
| `/api/v1/deals` | Deals & pipeline management |
| `/api/v1/tasks` | Task management |
| `/api/v1/tickets` | Ticket management |
| `/api/v1/activities` | Activity timeline |
| `/api/v1/analytics` | Dashboard analytics (Redis-cached) |
| `/api/v1/search` | Full-text search across entities |
| `/api/v1/custom-fields` | Custom field definitions |
| `/api/v1/automations` | Automation workflows |
| `/api/v1/email` | Email templates & sending |
| `/api/v1/webhooks` | Webhook subscriptions |
| `/api/v1/api-keys` | API key management |
| `/api/v1/files` | File upload, download, delete |
| `/api/v1/sse` | Real-time Server-Sent Events |
| `/api/v1/audit-logs` | Audit trail |

Interactive API documentation is available at `/api/docs` when the API server is running.

---

## Roadmap

- [x] Command palette (Cmd+K)
- [x] Dark mode
- [x] Real-time updates (SSE)
- [x] In-app notification center
- [x] Full-text search
- [x] File uploads
- [x] Internationalization (i18n)
- [ ] Slack & GitHub integrations
- [ ] Email open/click tracking
- [ ] Customer self-service portal
- [ ] Canned responses for tickets
- [ ] Email-to-ticket conversion

---

## Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on development setup, code standards, and the PR process.

For security vulnerabilities, please see [SECURITY.md](SECURITY.md) for responsible disclosure policy.

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md).

---

## License

Konnekt is open-source software licensed under the [GNU Affero General Public License v3.0](LICENSE).

You are free to use, modify, and distribute Konnekt. If you run a modified version as a network service, you must make the source code available to users of that service.

---

<div align="center">

**If you find Konnekt useful, give it a star!**

Built with care for teams who deserve better tools.

</div>
