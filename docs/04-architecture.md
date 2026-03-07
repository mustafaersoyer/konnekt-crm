# Konnekt — System Architecture

## 1. High-Level Architecture

```
                          ┌──────────────┐
                          │   Browser    │
                          │  (React 19)  │
                          └──────┬───────┘
                                 │ HTTPS
              ┌──────────────────┼──────────────────┐
              │                  │                  │
       ┌──────┴──────┐   ┌──────┴──────┐          │
       │   Next.js   │   │    Hono     │          │
       │  (Frontend) │   │   (API)     │          │
       │             │──→│             │          │
       │  SSR + SPA  │   │  REST API   │          │
       │             │   │  OpenAPI    │          │
       └─────────────┘   └──────┬──────┘          │
                                │                  │
              ┌─────────────────┼──────────────────┤
              │                 │                  │
       ┌──────┴──────┐  ┌──────┴──────┐   ┌──────┴──────┐
       │ PostgreSQL  │  │    Redis    │   │  RabbitMQ   │
       │   (Data)    │  │  (Cache +   │   │  (Message   │
       │             │  │   Pub/Sub)  │   │   Queue)    │
       └─────────────┘  └─────────────┘   └──────┬──────┘
                                                  │
                                           ┌──────┴──────┐
                                           │   Workers   │
                                           │             │
                                           │ • Email     │
                                           │ • Webhook   │
                                           │ • Automation│
                                           │ • Analytics │
                                           └──────┬──────┘
                                                  │
                                           ┌──────┴──────┐
                                           │    MinIO    │
                                           │  (Files/S3) │
                                           └─────────────┘
```

---

## 2. Application Layers

### Frontend (apps/web — Next.js)
```
┌─────────────────────────────────────────────────────────────┐
│  React Server Components ← Server-side rendering           │
│  React Client Components ← Interactive UI                  │
│  Hono RPC Client (hc)   ← Type-safe API calls             │
│  Zustand                 ← UI state management             │
│  React Query             ← Server state + caching          │
└─────────────────────────────────────────────────────────────┘
```

### Backend (apps/api — Hono)
```
┌─────────────────────────────────────────────────────────────┐
│                  Feature Modules                            │
│                                                             │
│  contacts/   deals/      tasks/       tickets/             │
│  companies/  automations/ analytics/  webhooks/            │
│                                                             │
│  Each module contains:                                      │
│    *.routes.ts      ← Hono route definitions (Zod OpenAPI) │
│    *.service.ts     ← Business logic                       │
│    *.repository.ts  ← Drizzle queries (workspace-scoped)   │
├─────────────────────────────────────────────────────────────┤
│                    Middleware                                │
│                                                             │
│  Auth · Rate limiting · CORS · Logging · Error handling    │
│  Workspace context injection                                │
├─────────────────────────────────────────────────────────────┤
│                   Infrastructure                            │
│                                                             │
│  PostgreSQL  Redis  RabbitMQ  MinIO  SMTP                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Project Structure (Feature-Based Monorepo)

Each app and package is organized by **feature/domain** rather than by technical layer. This means all code related to "contacts" (routes, service, repository, validators, components) lives together, making it easier to find, modify, and delete features.

```
konnekt/
├── apps/
│   ├── web/                              # Next.js 15 (frontend only)
│   │   ├── src/
│   │   │   ├── app/                      # Next.js App Router (pages)
│   │   │   │   ├── (auth)/
│   │   │   │   │   ├── login/page.tsx
│   │   │   │   │   ├── register/page.tsx
│   │   │   │   │   └── layout.tsx
│   │   │   │   ├── (dashboard)/
│   │   │   │   │   ├── layout.tsx        # Sidebar + header layout
│   │   │   │   │   ├── page.tsx          # Dashboard home
│   │   │   │   │   ├── contacts/
│   │   │   │   │   │   ├── page.tsx
│   │   │   │   │   │   └── [id]/page.tsx
│   │   │   │   │   ├── companies/
│   │   │   │   │   ├── deals/
│   │   │   │   │   ├── tasks/
│   │   │   │   │   ├── tickets/
│   │   │   │   │   ├── automations/
│   │   │   │   │   └── settings/
│   │   │   │   ├── layout.tsx
│   │   │   │   └── globals.css
│   │   │   │
│   │   │   ├── features/                 # Feature modules (frontend)
│   │   │   │   ├── contacts/
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── contact-list.tsx
│   │   │   │   │   │   ├── contact-form.tsx
│   │   │   │   │   │   ├── contact-detail.tsx
│   │   │   │   │   │   └── contact-card.tsx
│   │   │   │   │   ├── hooks/
│   │   │   │   │   │   ├── use-contacts.ts
│   │   │   │   │   │   └── use-contact-mutations.ts
│   │   │   │   │   └── stores/
│   │   │   │   │       └── contact-filter.store.ts
│   │   │   │   ├── companies/
│   │   │   │   │   ├── components/
│   │   │   │   │   └── hooks/
│   │   │   │   ├── deals/
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── pipeline-board.tsx
│   │   │   │   │   │   ├── deal-card.tsx
│   │   │   │   │   │   ├── deal-form.tsx
│   │   │   │   │   │   └── deal-detail.tsx
│   │   │   │   │   ├── hooks/
│   │   │   │   │   └── stores/
│   │   │   │   ├── tasks/
│   │   │   │   ├── tickets/
│   │   │   │   ├── automations/
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── kpi-cards.tsx
│   │   │   │   │   │   ├── pipeline-funnel.tsx
│   │   │   │   │   │   ├── revenue-chart.tsx
│   │   │   │   │   │   └── activity-feed.tsx
│   │   │   │   │   └── hooks/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── components/               # Shared components
│   │   │   │   ├── ui/                   # Shadcn/UI base
│   │   │   │   │   ├── button.tsx
│   │   │   │   │   ├── input.tsx
│   │   │   │   │   ├── dialog.tsx
│   │   │   │   │   ├── table.tsx
│   │   │   │   │   └── ...
│   │   │   │   ├── layout/
│   │   │   │   │   ├── sidebar.tsx
│   │   │   │   │   ├── header.tsx
│   │   │   │   │   ├── command-palette.tsx
│   │   │   │   │   └── breadcrumbs.tsx
│   │   │   │   └── shared/
│   │   │   │       ├── data-table.tsx
│   │   │   │       ├── rich-text-editor.tsx
│   │   │   │       ├── file-upload.tsx
│   │   │   │       ├── activity-timeline.tsx
│   │   │   │       ├── tag-input.tsx
│   │   │   │       └── empty-state.tsx
│   │   │   │
│   │   │   ├── hooks/                    # Global hooks
│   │   │   │   ├── use-debounce.ts
│   │   │   │   ├── use-keyboard-shortcut.ts
│   │   │   │   └── use-workspace.ts
│   │   │   ├── stores/                   # Global stores
│   │   │   │   └── ui.store.ts           # Sidebar, theme, command palette
│   │   │   └── lib/
│   │   │       ├── api-client.ts         # Hono RPC client (hc)
│   │   │       └── utils.ts
│   │   │
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── api/                              # Hono (REST API)
│   │   ├── src/
│   │   │   ├── features/                 # Feature modules (backend)
│   │   │   │   ├── contacts/
│   │   │   │   │   ├── contact.routes.ts
│   │   │   │   │   ├── contact.service.ts
│   │   │   │   │   └── contact.repository.ts
│   │   │   │   ├── companies/
│   │   │   │   │   ├── company.routes.ts
│   │   │   │   │   ├── company.service.ts
│   │   │   │   │   └── company.repository.ts
│   │   │   │   ├── deals/
│   │   │   │   │   ├── deal.routes.ts
│   │   │   │   │   ├── deal.service.ts
│   │   │   │   │   └── deal.repository.ts
│   │   │   │   ├── pipelines/
│   │   │   │   │   ├── pipeline.routes.ts
│   │   │   │   │   ├── pipeline.service.ts
│   │   │   │   │   └── pipeline.repository.ts
│   │   │   │   ├── tasks/
│   │   │   │   │   ├── task.routes.ts
│   │   │   │   │   ├── task.service.ts
│   │   │   │   │   └── task.repository.ts
│   │   │   │   ├── tickets/
│   │   │   │   │   ├── ticket.routes.ts
│   │   │   │   │   ├── ticket.service.ts
│   │   │   │   │   └── ticket.repository.ts
│   │   │   │   ├── activities/
│   │   │   │   │   ├── activity.routes.ts
│   │   │   │   │   ├── activity.service.ts
│   │   │   │   │   └── activity.repository.ts
│   │   │   │   ├── automations/
│   │   │   │   │   ├── automation.routes.ts
│   │   │   │   │   ├── automation.service.ts
│   │   │   │   │   ├── automation.repository.ts
│   │   │   │   │   └── automation.engine.ts
│   │   │   │   ├── analytics/
│   │   │   │   │   ├── analytics.routes.ts
│   │   │   │   │   └── analytics.service.ts
│   │   │   │   ├── webhooks/
│   │   │   │   │   ├── webhook.routes.ts
│   │   │   │   │   ├── webhook.service.ts
│   │   │   │   │   └── webhook.repository.ts
│   │   │   │   ├── email/
│   │   │   │   │   ├── email.routes.ts
│   │   │   │   │   └── email.service.ts
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.routes.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   └── auth.middleware.ts
│   │   │   │   └── workspace/
│   │   │   │       ├── workspace.routes.ts
│   │   │   │       ├── workspace.service.ts
│   │   │   │       └── workspace.repository.ts
│   │   │   │
│   │   │   ├── middleware/               # Cross-cutting middleware
│   │   │   │   ├── auth.ts
│   │   │   │   ├── rate-limit.ts
│   │   │   │   ├── workspace-context.ts
│   │   │   │   ├── error-handler.ts
│   │   │   │   └── request-logger.ts
│   │   │   │
│   │   │   ├── lib/                      # API-level utilities
│   │   │   │   ├── redis.ts
│   │   │   │   ├── rabbitmq.ts
│   │   │   │   ├── minio.ts
│   │   │   │   ├── smtp.ts
│   │   │   │   ├── logger.ts
│   │   │   │   ├── cache.ts
│   │   │   │   └── errors.ts
│   │   │   │
│   │   │   ├── app.ts                    # Hono app — mounts all feature routes
│   │   │   └── index.ts                  # Node.js server entry point
│   │   │
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── worker/                           # Background job processors
│       ├── src/
│       │   ├── jobs/
│       │   │   ├── email.job.ts
│       │   │   ├── webhook.job.ts
│       │   │   ├── automation.job.ts
│       │   │   ├── analytics.job.ts
│       │   │   ├── import.job.ts
│       │   │   └── cleanup.job.ts
│       │   ├── lib/
│       │   │   └── consumer.ts           # RabbitMQ consumer base
│       │   └── index.ts                  # Worker entry point
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── db/                               # Drizzle schema + client (shared)
│   │   ├── src/
│   │   │   ├── schema/
│   │   │   │   ├── index.ts
│   │   │   │   ├── auth.schema.ts
│   │   │   │   ├── workspace.schema.ts
│   │   │   │   ├── contact.schema.ts
│   │   │   │   ├── company.schema.ts
│   │   │   │   ├── deal.schema.ts
│   │   │   │   ├── task.schema.ts
│   │   │   │   ├── ticket.schema.ts
│   │   │   │   ├── activity.schema.ts
│   │   │   │   ├── automation.schema.ts
│   │   │   │   ├── email.schema.ts
│   │   │   │   └── webhook.schema.ts
│   │   │   ├── client.ts
│   │   │   ├── migrate.ts
│   │   │   └── seed.ts
│   │   ├── migrations/
│   │   ├── drizzle.config.ts
│   │   └── package.json
│   │
│   ├── validators/                       # Zod schemas (shared)
│   │   ├── src/
│   │   │   ├── contact.validator.ts
│   │   │   ├── company.validator.ts
│   │   │   ├── deal.validator.ts
│   │   │   ├── task.validator.ts
│   │   │   ├── ticket.validator.ts
│   │   │   ├── automation.validator.ts
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── types/                            # Shared TypeScript types
│   │   ├── src/
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── config/                           # Shared config
│       ├── src/
│       │   ├── env.ts                    # Zod-validated env parsing
│       │   └── constants.ts
│       └── package.json
│
├── tests/
│   ├── unit/                             # Vitest unit tests
│   │   ├── api/                          # API feature tests
│   │   │   ├── contacts/
│   │   │   ├── deals/
│   │   │   └── ...
│   │   └── utils/
│   ├── integration/                      # Vitest integration tests
│   │   └── api/                          # Hono route handler tests
│   └── e2e/                              # Playwright E2E tests
│       ├── auth.spec.ts
│       ├── contacts.spec.ts
│       ├── deals.spec.ts
│       └── dashboard.spec.ts
│
├── docker/
│   ├── Dockerfile.web                    # Next.js production build
│   ├── Dockerfile.api                    # Hono API production build
│   ├── Dockerfile.worker                 # Worker production build
│   ├── Dockerfile.dev                    # Development with hot reload
│   └── docker-compose.yml               # Full stack
│
├── .github/
│   └── workflows/
│       ├── ci.yml                        # Lint → Test → Build (all apps)
│       ├── release.yml                   # Semantic release
│       └── docker-publish.yml            # Push images to GHCR
│
├── docs/
├── turbo.json                            # Turborepo pipeline config
├── pnpm-workspace.yaml                   # pnpm workspace definition
├── tsconfig.json                         # Base TypeScript config
├── vitest.config.ts
├── playwright.config.ts
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── LICENSE                               # MIT
└── README.md
```

### Feature Module Convention

Each backend feature module follows the same pattern:

```
features/<domain>/
  ├── <domain>.routes.ts       # Hono route definitions with Zod OpenAPI
  ├── <domain>.service.ts      # Business logic (framework-agnostic)
  └── <domain>.repository.ts   # Drizzle queries (workspace-scoped)
```

Each frontend feature module follows the same pattern:

```
features/<domain>/
  ├── components/              # Domain-specific React components
  ├── hooks/                   # Domain-specific hooks (API calls via Hono RPC)
  └── stores/                  # Domain-specific Zustand stores (optional)
```

**Why feature-based?**
- **Colocation**: Everything about "contacts" is in one folder — easy to find
- **Deletability**: Remove a feature by deleting its folder
- **Ownership**: Clear boundaries for team members
- **Scalability**: Add new features without touching existing code

---

## 4. Multi-Tenancy Architecture

Konnekt uses a **shared database, shared schema** multi-tenancy model with workspace-based isolation.

```
┌───────────────────────────────────────┐
│            HTTP Request               │
│  Header: x-workspace-id: ws_abc123   │
└──────────────────┬────────────────────┘
                   │
┌──────────────────┴────────────────────┐
│          Auth Middleware               │
│  1. Verify JWT token                  │
│  2. Load user from session            │
│  3. Verify user belongs to workspace  │
│  4. Attach workspaceId to context     │
└──────────────────┬────────────────────┘
                   │
┌──────────────────┴────────────────────┐
│          Service Layer                │
│  Every query includes:               │
│  WHERE workspace_id = ctx.workspaceId │
└──────────────────┬────────────────────┘
                   │
┌──────────────────┴────────────────────┐
│          PostgreSQL                   │
│  Row-Level Security (RLS) as         │
│  additional safety net               │
└───────────────────────────────────────┘
```

**Implementation**:
- Every table has a `workspace_id` column (foreign key)
- Service layer always filters by `workspace_id` from the request context
- PostgreSQL RLS policies provide a secondary defense layer
- Users can belong to multiple workspaces (many-to-many)

---

## 5. Authentication Flow

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Browser  │────→│ Auth.js  │────→│ Database │     │  Redis   │
│          │     │ Provider │     │ (users)  │     │(sessions)│
│          │     │          │     │          │     │          │
│ 1. Login │────→│ 2.Verify │────→│ 3.Query  │     │          │
│          │←────│   user   │←────│  user    │     │          │
│          │     │          │     │          │     │          │
│ 4.Receive│←────│ 5.Create │─────────────────────→│ 6.Store  │
│   JWT    │     │  session │     │          │     │ session  │
└─────────┘     └──────────┘     └──────────┘     └──────────┘

Subsequent requests:
┌─────────┐     ┌──────────┐     ┌──────────┐
│ Browser  │────→│  Auth    │────→│  Redis   │
│          │     │Middleware│     │          │
│ JWT in   │────→│ Verify + │────→│ Validate │
│ cookie   │     │ decode   │     │ session  │
│          │←────│ Attach   │←────│ Return   │
│          │     │ ctx.user │     │ user     │
└─────────┘     └──────────┘     └──────────┘
```

---

## 6. Async Job Processing

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│  API Layer  │         │  RabbitMQ   │         │   Workers   │
│             │         │             │         │             │
│ Deal stage  │────────→│ automation  │────────→│ Evaluate    │
│ changed     │ publish │ .exchange   │ consume │ automation  │
│             │         │             │         │ rules       │
│             │         │    ┌────────┤         │     │       │
│             │         │    │ DLX    │         │     ▼       │
│             │         │    │(retry) │←────────│ On failure  │
│             │         │    └────────┘         │ (3 retries) │
└─────────────┘         └─────────────┘         └─────────────┘

Job Types:
├── email.send           → Send email via SMTP
├── email.track          → Process open/click tracking
├── webhook.deliver      → POST to external URL (with retry)
├── automation.evaluate  → Run automation rules engine
├── automation.execute   → Execute automation actions
├── analytics.aggregate  → Aggregate dashboard metrics
├── import.process       → Process CSV import
└── cleanup.sessions     → Clean expired sessions
```

---

## 7. Caching Strategy

```
┌─────────────────────────────────────────────┐
│              Cache Layers                    │
│                                             │
│  L1: React Query (client)     TTL: 30s     │
│      ├── Contact list                       │
│      ├── Deal pipeline                      │
│      └── Dashboard widgets                  │
│                                             │
│  L2: Redis (server)           TTL: 5min    │
│      ├── Dashboard aggregations             │
│      ├── Pipeline statistics                │
│      ├── User permissions                   │
│      └── Workspace settings                 │
│                                             │
│  L3: PostgreSQL (source of truth)           │
│      └── All persistent data                │
└─────────────────────────────────────────────┘

Cache Invalidation:
- Write-through: On mutation, update DB → invalidate Redis key → 
  publish event → React Query refetches
- TTL-based: Dashboard aggregations expire after 5 minutes
- Event-based: Redis Pub/Sub notifies other tabs/users of changes
```

---

## 8. Real-Time Updates

```
┌─────────┐  mutation   ┌──────────┐  publish   ┌──────────┐
│ User A  │────────────→│  Server  │───────────→│  Redis   │
│         │             │          │            │  Pub/Sub │
└─────────┘             └──────────┘            └────┬─────┘
                                                     │
                                                subscribe
                                                     │
┌─────────┐  SSE push   ┌──────────┐  message  ┌────┴─────┐
│ User B  │←────────────│  Server  │←──────────│  Redis   │
│         │             │  (SSE)   │           │  Pub/Sub │
└─────────┘             └──────────┘           └──────────┘

Events:
├── deal.moved        → Pipeline board updates in real-time
├── contact.updated   → Contact detail refreshes
├── ticket.assigned   → Agent sees new ticket
├── comment.created   → Activity feed updates
└── notification.new  → Bell icon badge updates
```

**Technology**: Server-Sent Events (SSE) via Hono route handlers. SSE chosen over WebSocket because:
- Simpler to implement and maintain
- Works through proxies and load balancers without special config
- Sufficient for our use case (server → client push)
- Falls back gracefully (polling) if SSE is unavailable

---

## 9. Automation Engine

```
┌──────────────────────────────────────────────────────┐
│                 Automation Rule                       │
│                                                      │
│  WHEN: deal.stage.changed                            │
│  IF:   deal.stage == "Won" AND deal.value > 10000    │
│  THEN: send_email(template: "big_deal_won")          │
│        create_task(title: "Schedule onboarding")     │
│        send_webhook(url: "https://...")               │
└───────────────────────┬──────────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────────┐
│              Automation Engine Flow                   │
│                                                      │
│  1. Event occurs (deal stage changed)                │
│  2. Published to RabbitMQ automation.exchange         │
│  3. Automation worker consumes event                 │
│  4. Load all active automations for this trigger     │
│  5. Evaluate conditions against event data           │
│  6. For matching rules: execute actions              │
│     a. Each action is a separate message             │
│     b. Actions execute independently (one failure    │
│        doesn't block others)                         │
│  7. Log execution result (success/failure/skipped)   │
└──────────────────────────────────────────────────────┘
```

---

## 10. API Architecture

```
External consumers:        Internal (frontend):
     │                           │
     ▼                           ▼
┌──────────────────────────────────────┐
│           Hono REST API              │
│           /api/v1/*                  │
│                                      │
│  OpenAPI 3.1 (auto-generated)       │
│  Swagger UI at /api/docs            │
│                                      │
│  Frontend calls via Hono RPC (hc)   │
│  → type-safe, zero codegen          │
│                                      │
│  External calls via standard REST   │
│  → API key auth, same endpoints     │
└──────────────┬───────────────────────┘
               │
        ┌──────┴──────┐
        │   Feature   │   ← Business logic inside feature modules
        │   Modules   │   ← One API, one source of truth
        └─────────────┘
```

Single REST API versioned at `/api/v1/`, documented with OpenAPI 3.1 (auto-generated from `@hono/zod-openapi`). The Next.js frontend uses `hc` (Hono Client) for type-safe API calls — same endpoints, inferred types from route definitions.

---

## 11. Deployment Architecture

### Self-Hosted (Docker Compose)

```yaml
services:
  web:        # Next.js frontend (SSR + client)
  api:        # Hono REST API
  worker:     # Background job processors
  postgres:   # PostgreSQL 16
  redis:      # Redis 7
  rabbitmq:   # RabbitMQ 3.13 (with management plugin)
  minio:      # MinIO (S3-compatible storage)
```

### Production (Cloud)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel /   │     │  Railway /  │     │  AWS S3 /   │
│  Coolify /   │     │  Supabase / │     │  CloudFlare │
│  Docker      │     │  Neon DB    │     │  R2          │
│  (App)       │     │  (Postgres) │     │  (Storage)  │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │
       └───────────────────┴───────────────────┘
                    │
            ┌───────┴───────┐
            │  Upstash /    │
            │  Redis Cloud  │
            │  (Redis)      │
            └───────────────┘
```

---

## 12. Security Architecture

```
┌──────────────────────────────────────────────────────┐
│                 Security Layers                       │
│                                                      │
│  1. HTTPS (TLS 1.3)                                 │
│  2. CORS whitelist                                   │
│  3. Rate limiting (Redis sliding window)             │
│  4. CSRF tokens (Auth.js built-in)                   │
│  5. JWT validation + session check                   │
│  6. RBAC permission check                            │
│  7. Workspace isolation (workspace_id filter)        │
│  8. Input validation (Zod schemas)                   │
│  9. SQL injection prevention (Drizzle parameterized) │
│  10. XSS prevention (React + CSP headers)            │
│  11. PostgreSQL RLS (defense in depth)               │
│  12. Audit logging (sensitive operations)            │
└──────────────────────────────────────────────────────┘
```
