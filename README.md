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

<br />

<img src="dashboard.png" alt="Konnekt Dashboard" width="100%" style="border-radius: 12px;" />

<br />

<img src="commandpalette.png" alt="Konnekt Command Palette" width="100%" style="border-radius: 12px;" />

<br />

<img src="mobile-dashboard.png" alt="Konnekt Mobile Dashboard" width="360" style="border-radius: 12px;" />

</div>

---

## Table of Contents

1. [Why Konnekt?](#why-konnekt)
2. [Technical Overview](#technical-overview)
   - [Tech Stack](#tech-stack)
   - [Architecture](#architecture)
   - [Clean Architecture & SOLID Principles](#clean-architecture--solid-principles)
   - [Technical Decisions](#technical-decisions)
   - [Engineering Practices](#engineering-practices)
3. [Product Features](#product-features)
   - [Contact & Company Management](#contact--company-management) · [Deal Pipeline & Kanban](#deal-pipeline--kanban) · [Task Management](#task-management) · [Ticket System](#ticket-system) · [Automations](#automations) · [Analytics Dashboard](#analytics-dashboard) · [Search](#search) · [Command Palette](#command-palette-cmdk) · [Real-Time Updates](#real-time-updates) · [Notifications](#notifications) · [Email & Templates](#email--templates) · [File Uploads](#file-uploads) · [Webhooks & API](#webhooks--api) · [Workspace & Team](#workspace--team) · [Multi-Language Support](#multi-language-support) · [Dark Mode & Theming](#dark-mode--theming) · [Responsive Design](#responsive-design) · [Rich Text Editor](#rich-text-editor)
4. [Quick Start](#quick-start)
5. [API](#api)
6. [Roadmap](#roadmap)
7. [Contributing](#contributing)
8. [License](#license)

---

## Why Konnekt?

Most CRMs are bloated, expensive, and lock your data behind proprietary walls. Konnekt is different:

- **Self-hosted & open-source** — Your data stays on your servers. No per-seat pricing, no vendor lock-in, no limits.
- **Modern stack** — Built with Next.js 15, React 19, and Hono. Fast to use, fast to develop on.
- **Developer-friendly** — REST API with OpenAPI docs, webhooks, API keys, and a clean codebase you can actually read.
- **Production-ready** — Security headers, Redis caching, distributed rate limiting, real-time updates, full observability, and comprehensive test coverage.
- **Enterprise-grade** — i18n, WCAG 2.1 AA accessibility, Kubernetes-ready, CI/CD pipelines, and structured logging.

---

## Technical Overview

### Tech Stack

| Layer             | Technology                                                                                                   |
| :---------------- | :----------------------------------------------------------------------------------------------------------- |
| **Frontend**      | Next.js 15, React 19, Tailwind CSS v4, Shadcn/UI, Zustand, React Query, Recharts, Tiptap, dnd-kit, next-intl |
| **Backend**       | Hono, @hono/zod-openapi, Drizzle ORM, Pino (structured logging)                                              |
| **Database**      | PostgreSQL 16 (with full-text search via `tsvector`)                                                         |
| **Cache**         | Redis 7 (analytics caching, rate limiting, search cache)                                                     |
| **Queue**         | RabbitMQ (email delivery, webhook dispatch, automation events)                                               |
| **Storage**       | MinIO (S3-compatible file uploads)                                                                           |
| **Real-time**     | Server-Sent Events (SSE)                                                                                     |
| **Monorepo**      | Turborepo, pnpm workspaces                                                                                   |
| **Testing**       | Vitest (unit + integration), Playwright (E2E)                                                                |
| **CI/CD**         | GitHub Actions (lint, typecheck, test, E2E, coverage, Docker build + push)                                   |
| **Deploy**        | Docker (multi-stage builds), Kubernetes manifests, Kustomize                                                 |
| **Observability** | Sentry (error tracking), Pino (JSON logging), request ID tracing                                             |

### Architecture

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

#### Backend Architecture (3-Layer)

Every feature follows a strict **Routes → Service → Repository** pattern:

- **Routes** — Thin HTTP handlers. Call service, return response. No business logic.
- **Service** — Framework-agnostic business logic. Receives plain objects, throws custom errors.
- **Repository** — All database access. Soft deletes, cursor-based pagination.

```
apps/api/src/features/<domain>/
├── <domain>.routes.ts        # Hono + Zod OpenAPI route definitions
├── <domain>.service.ts       # Business logic (testable, framework-agnostic)
├── <domain>.repository.ts    # Drizzle queries (workspace-scoped)
└── <domain>.service.test.ts  # Unit tests (mocked repository)
```

#### Frontend Architecture

- **Feature modules** — Each domain has its own `components/`, `hooks/` directories
- **Server state** — React Query for data fetching, caching, and cache invalidation via SSE
- **UI state** — Zustand stores (auth + UI)
- **Forms** — React Hook Form + Zod resolver (shared schemas from `@konnekt/validators`)

For detailed architecture documentation, see [`docs/04-architecture.md`](docs/04-architecture.md).

### Clean Architecture & SOLID Principles

The codebase follows Clean Architecture with strict layer separation. Dependencies always point inward — outer layers depend on inner layers, never the reverse.

**Dependency Flow:**

```
Route (HTTP) → Service (Business Logic) → Repository (Data Access)
     ↑                                           ↓
  Zod Schema                                  Database
```

- **Single Responsibility** — Each layer has exactly one reason to change. A database migration never touches route handlers; an HTTP framework swap never touches business logic.
- **Open/Closed** — New error types extend `AppError` without modifying the error handler. New entity types plug into the custom fields system without changing existing code. `requireRole(...roles)` supports new roles without touching auth logic.
- **Liskov Substitution** — All custom errors (`NotFoundError`, `ConflictError`, `ForbiddenError`, `ValidationError`, `UnauthorizedError`) extend `AppError` and are caught uniformly by the global error handler.
- **Interface Segregation** — Services depend on repository interfaces (object shape), not the full Drizzle client. The `publish()` facade exposes only what services need from amqplib. Frontend hooks expose query/mutation pairs, not raw fetch logic.
- **Dependency Inversion** — Services receive their repository through factory injection (`createContactService(repo)`), never importing a concrete database module. This allows unit tests to inject mock repositories with zero database dependency.

**Design Patterns Used:**

| Pattern | Where | Purpose |
|:--------|:------|:--------|
| Repository | `*.repository.ts` | Encapsulate all data access behind a consistent interface |
| Factory + DI | `createXService(repo)` | Inject dependencies at composition root, enable testability |
| Facade | `lib/rabbitmq.ts`, `lib/cache.ts` | Hide infrastructure complexity behind simple function calls |
| Chain of Responsibility | `app.ts` middleware pipeline | Security → CORS → Logger → Rate Limit → Auth → Handler → Error |
| Observer / Event-Driven | Service → RabbitMQ → Worker | Loose coupling between business actions and side effects |
| Composition Root | Route factory functions | Wire all dependencies in one place, keep layers decoupled |

### Technical Decisions

Key architectural choices and their rationale:

| Decision | Chosen | Over | Why |
|:---------|:-------|:-----|:----|
| **API Framework** | Hono | Express | Web Standards API, built-in typed client for end-to-end type inference, native Zod OpenAPI integration, 4x faster routing |
| **ORM** | Drizzle | Prisma | SQL-like query API with no code generation step, lighter runtime, better TypeScript inference for complex joins |
| **Real-time** | SSE | WebSocket | Unidirectional server→client push is sufficient for CRM updates; no special proxy/load balancer config; works over standard HTTP; auto-reconnect built into `EventSource` API |
| **Auth storage** | HttpOnly Cookie | JWT in localStorage | Immune to XSS token theft; server-side session revocation; no token refresh complexity; SameSite=Lax for CSRF protection |
| **State management** | Zustand | Redux | Minimal boilerplate for 2 small stores (auth + UI); no providers/context needed; built-in persist middleware |
| **Server state** | React Query | SWR | First-class mutation support with optimistic updates and rollback; cache invalidation via SSE events; devtools; infinite query support |
| **Message queue** | RabbitMQ | Redis Pub/Sub | Message persistence across restarts; dead letter exchanges for failed job inspection; topic-based routing; acknowledgment protocol |
| **Search** | PostgreSQL FTS | Elasticsearch | No additional infrastructure; `tsvector` + `ts_rank` sufficient for CRM-scale data (10k–100k records); ILIKE fallback for partial matches |
| **Monorepo** | Turborepo + pnpm | Nx / Lerna | Zero config for basic task orchestration; pnpm workspace protocol for local packages; faster installs with content-addressable store |
| **CSS** | Tailwind v4 | CSS Modules / styled-components | CSS variables as design tokens via `@theme`; utility-first composability; zero runtime cost; native dark mode with `class` strategy |

### Engineering Practices

#### End-to-End Type Safety

The entire stack shares a single type system — from database schema to API response to React component props. No manual type synchronization, no `any` escape hatches.

- **Hono Typed Client** — Frontend API calls use `hono/client` which infers request/response types directly from the backend route definitions. A route change in the API immediately surfaces type errors in the frontend at compile time.
- **Drizzle → Zod → Hono → React** — Database schema (Drizzle) → validation schemas (`@konnekt/validators`) → route definitions (`@hono/zod-openapi`) → typed client (`hono/client`) → React Query hooks. Every layer is statically typed with zero manual mapping.
- **Shared types package** — `@konnekt/types` exports domain types (`EntityType`, `DealStageType`, `TaskStatus`, `TicketPriority`, etc.) consumed by all three apps (web, api, worker).
- **Zod-inferred types** — All request/response types are inferred from Zod schemas (`z.infer<typeof schema>`), never hand-written. Schema changes propagate type changes automatically.

#### Shared Validation (Single Source of Truth)

Validation logic is defined once in `@konnekt/validators` and enforced identically on both the backend (Hono route middleware) and the frontend (React Hook Form resolver). No duplicate validation rules, no client/server drift.

- **14 validator modules** covering auth, contacts, companies, deals, tasks, tickets, activities, automations, email, webhooks, API keys, custom fields, and workspaces
- **Backend** — Zod schemas are passed to `@hono/zod-openapi` route definitions. Invalid requests are rejected at the middleware layer before reaching the service, and the schemas auto-generate OpenAPI/Swagger documentation.
- **Frontend** — The same Zod schemas are used as `zodResolver` in React Hook Form. Form validation messages match server-side errors exactly.
- **Common schemas** — Reusable primitives like `paginationSchema`, `cursorPaginationSchema`, `searchSchema`, and `workspaceIdSchema` ensure consistent parameter handling across all endpoints.

#### Security

- **HttpOnly cookie auth** — Session tokens stored in HttpOnly, Secure, SameSite=Lax cookies (not localStorage). Immune to XSS token theft. Bearer header still supported for API key / programmatic access.
- **Security headers** — CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Permissions-Policy, Referrer-Policy
- **Distributed rate limiting** — Redis sliding window (ZSET) with `X-RateLimit-*` response headers and fail-open fallback
- **Multi-tenant isolation** — Every database query scoped by `workspaceId` from auth context (never from user input)
- **API key hashing** — SHA-256 before storage, prefix-only in plain text
- **Webhook signatures** — HMAC-SHA256 for payload verification
- **CORS** — Origin-restricted to configured `WEB_URL`

#### Performance

- **Redis caching** — Analytics aggregations (30s–300s TTL), search results (30s TTL), with `buildCacheKey()` pattern and graceful cache failure
- **Cursor-based pagination** — No OFFSET queries; fetch `limit+1` to detect `hasMore`
- **Batch database operations** — Multi-row inserts (e.g. pipeline stages) and SQL-level array merges (e.g. tag updates) instead of N+1 loops
- **Virtualized rendering** — `@tanstack/react-virtual` auto-activates for lists with 50+ rows
- **Optimistic updates** — React Query `onMutate` for instant UI feedback on mutations, automatic rollback on error
- **Parallel queries** — `Promise.all` for multi-entity searches, analytics dashboard aggregations

#### Background Processing

- **RabbitMQ workers** — Dedicated worker process with email and webhook job handlers
- **Dead letter queues** — Failed jobs routed to DLX after max retries for inspection
- **Retry with backoff** — Configurable max retries with exponential backoff
- **Graceful shutdown** — SIGINT/SIGTERM handlers for clean channel/connection closure
- **Idempotent jobs** — Workers designed for safe re-processing

#### Scalability

The architecture is designed to scale horizontally at every layer without code changes.

- **Stateless API** — No in-memory session state. All shared state lives in Redis (sessions, rate limit counters, cache). API instances can be replicated behind a load balancer with zero coordination.
- **Kubernetes-ready** — Deployment manifests with configurable replica counts, readiness/liveness probes (`/api/health`), and resource limits. Kustomize overlays for environment-specific configuration.
- **Connection pooling** — PostgreSQL connection pool via Drizzle, Redis connection reuse via ioredis, RabbitMQ channel pooling — no connection-per-request overhead.

#### Accessibility (WCAG 2.1 AA)

- **Semantic HTML** — `<nav>`, `<main>`, `<ol>/<li>` breadcrumbs, `role="dialog"`, `role="table"`
- **ARIA attributes** — `aria-current="page"`, `aria-label`, `aria-sort`, `aria-modal`, `aria-describedby`
- **Focus management** — Focus trap in dialogs/modals, skip-to-content link, auto-focus on open
- **Keyboard navigation** — Full keyboard support for command palette, dialogs, data tables
- **Screen reader support** — Descriptive labels, hidden text, proper heading hierarchy

#### Observability

- **Structured logging** — Pino JSON logger with request ID correlation across all services
- **Request tracing** — `X-Request-Id` header propagated through middleware chain
- **Error tracking** — Sentry integration (conditional, works with or without `@sentry/node`)
- **Health checks** — `GET /api/health` for container orchestration probes
- **Audit logs** — All sensitive operations recorded with user, action, and timestamp

#### Testing Strategy

| Layer                 | Framework                     | Coverage                                                                                   |
| :-------------------- | :---------------------------- | :----------------------------------------------------------------------------------------- |
| **Unit tests**        | Vitest                        | 13 service tests (API) + 28 component tests (Web) + 19 worker tests                        |
| **Integration tests** | Vitest + Hono `app.request()` | 56 test cases across contacts, companies, deals, auth                                      |
| **E2E tests**         | Playwright                    | 7 spec files: auth, contacts, companies, deals, tasks, settings, navigation                |
| **CI**                | GitHub Actions                | Typecheck → Lint → Unit tests (with coverage) → E2E (with Playwright + service containers) |

#### DevOps & Deployment

- **Docker** — Multi-stage builds for API, Web, Worker (`docker/Dockerfile.*`)
- **Docker Compose** — Development (`docker-compose.yml`) and production (`docker-compose.prod.yml`) with all services
- **Kubernetes** — Deployment, Service, Ingress, ConfigMap, Secret manifests with Kustomize
- **CI pipeline** — GitHub Actions: typecheck, lint, test with coverage, E2E with Playwright
- **CD pipeline** — Docker image build + push to GitHub Container Registry (GHCR) with semver tagging
- **Dependency management** — Dependabot with weekly scans and grouped minor/patch updates
- **Code quality** — ESLint + Prettier config, Husky pre-commit hooks with lint-staged
- **Database seeding** — `pnpm --filter @konnekt/db seed` for demo data (20 contacts, 10 companies, 15 deals, and more)

---

## Product Features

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
- Sub-second dashboard loading

### Search

Instantly find any contact, company, or deal from a single search bar.

- Relevance-ranked search results
- Partial match support for incomplete queries
- Results grouped by entity type

### Command Palette (Cmd+K)

Power-user navigation with a global command palette.

- Quick navigation to any page
- Action commands (Create Contact, Create Deal, etc.)
- Fuzzy search filtering
- Full keyboard navigation (Arrow keys, Enter, Escape)

### Real-Time Updates

Collaborative CRM experience — changes made by teammates appear instantly.

- Live updates when deals, contacts, tasks, or tickets change
- Workspace-scoped so you only see relevant changes
- Automatic reconnection if connection drops

### Notifications

Never miss an update with the built-in notification system.

- Bell icon with unread count badge
- Notification types: deal, task, ticket, contact
- Mark as read / mark all as read
- Relative timestamps

### Email & Templates

Send emails directly from contact and deal pages. Create reusable templates with dynamic variables.

- Variable placeholders: `{{contact.name}}`, `{{deal.value}}`, etc.
- Workspace-level email configuration
- Email sending history and logs
- Template management

### File Uploads

Attach files to your CRM records with ease.

- Upload images and documents
- File type validation and configurable size limits
- Secure download links

### Webhooks & API

Integrate Konnekt with any tool in your stack.

- REST API with interactive documentation
- API key authentication
- Webhook subscriptions for all CRM events with signed payloads
- Delivery with automatic retry

### Workspace & Team

Multi-workspace support with role-based access control.

- Google login or email/password authentication
- Roles: Owner, Admin, Member, Viewer
- Email-based team invitations
- Workspace settings: name, logo, timezone, currency
- Audit logs for compliance

### Multi-Language Support

Use Konnekt in your preferred language.

- English and Turkish out of the box
- In-app language switcher
- Easy to add new languages

### Dark Mode & Theming

Full dark mode support that persists across sessions and respects your OS preference.

- Three modes: Light, Dark, System
- Consistent visual identity across all pages
- No flash of unstyled content on page load

### Responsive Design

Works on any device — desktop, tablet, or phone.

- Collapsible sidebar on desktop, mobile-optimized navigation on small screens
- Touch-friendly interactions on Kanban boards
- All dialogs, forms, and the command palette adapt to screen size
- Responsive data tables that adjust column visibility

### Rich Text Editor

Write formatted notes, comments, and email templates with a block-based editor.

- Headings, bold, italic, lists, blockquotes, code blocks
- Keyboard shortcuts for all formatting actions
- Consistent styling across light and dark themes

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

| Service                 | URL                            |
| :---------------------- | :----------------------------- |
| Frontend                | http://localhost:3000          |
| API                     | http://localhost:4000          |
| API Docs (Swagger)      | http://localhost:4000/api/docs |
| Mailpit (email testing) | http://localhost:8025          |
| RabbitMQ Management     | http://localhost:15672         |
| MinIO Console           | http://localhost:9001          |

### Production Deployment

```bash
# Build and run everything with Docker
docker compose -f docker/docker-compose.prod.yml up -d

# Or deploy to Kubernetes
kubectl apply -k k8s/
```

### Available Scripts

| Command                          | Description                        |
| :------------------------------- | :--------------------------------- |
| `pnpm dev`                       | Start all apps in development mode |
| `pnpm dev:web`                   | Start frontend only                |
| `pnpm dev:api`                   | Start API only                     |
| `pnpm build`                     | Build all apps for production      |
| `pnpm typecheck`                 | Type-check all packages            |
| `pnpm lint`                      | Lint all packages                  |
| `pnpm test`                      | Run unit + integration tests       |
| `pnpm test:e2e`                  | Run Playwright E2E tests           |
| `pnpm db:generate`               | Generate Drizzle migrations        |
| `pnpm db:migrate`                | Run database migrations            |
| `pnpm db:studio`                 | Open Drizzle Studio (database GUI) |
| `pnpm --filter @konnekt/db seed` | Seed demo data                     |

---

## API

Konnekt exposes a fully documented REST API under `/api/v1`. Authentication is handled via API keys (`X-API-Key` header) or Bearer tokens.

| Endpoint                | Description                        |
| :---------------------- | :--------------------------------- |
| `/api/v1/auth`          | Authentication & sessions          |
| `/api/v1/workspaces`    | Workspace management               |
| `/api/v1/contacts`      | Contact CRUD & search              |
| `/api/v1/companies`     | Company CRUD & search              |
| `/api/v1/deals`         | Deals & pipeline management        |
| `/api/v1/tasks`         | Task management                    |
| `/api/v1/tickets`       | Ticket management                  |
| `/api/v1/activities`    | Activity timeline                  |
| `/api/v1/analytics`     | Dashboard analytics (Redis-cached) |
| `/api/v1/search`        | Full-text search across entities   |
| `/api/v1/custom-fields` | Custom field definitions           |
| `/api/v1/automations`   | Automation workflows               |
| `/api/v1/email`         | Email templates & sending          |
| `/api/v1/webhooks`      | Webhook subscriptions              |
| `/api/v1/api-keys`      | API key management                 |
| `/api/v1/files`         | File upload, download, delete      |
| `/api/v1/sse`           | Real-time Server-Sent Events       |
| `/api/v1/audit-logs`    | Audit trail                        |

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
