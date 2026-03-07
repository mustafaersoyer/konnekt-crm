# Konnekt — Tech Stack & Decision Records

## 1. Overview

This document details every technology choice in Konnekt and the reasoning behind each decision. Each choice is documented as an Architectural Decision Record (ADR) to demonstrate intentional, informed engineering decisions.

---

## 2. Stack Summary

```
┌─────────────────────────────────────────────────────────┐
│                       Frontend                          │
│  Next.js 15 · React 19 · TypeScript · Tailwind CSS     │
│  Shadcn/UI · Zustand · React Query · Tiptap · dnd-kit  │
├─────────────────────────────────────────────────────────┤
│                       Backend                           │
│  Hono · @hono/zod-openapi · Drizzle ORM                │
│  Zod · Pino · BullMQ                                   │
├─────────────────────────────────────────────────────────┤
│                     Data Layer                          │
│  PostgreSQL 16 · Redis 7 · MinIO (S3)                  │
├─────────────────────────────────────────────────────────┤
│                    Message Queue                        │
│  RabbitMQ (async jobs, event bus)                       │
├─────────────────────────────────────────────────────────┤
│                   Infrastructure                        │
│  Turborepo · Docker · GitHub Actions · Vitest           │
│  Playwright                                             │
└─────────────────────────────────────────────────────────┘
```

### Monorepo Structure

```
konnekt/
├── apps/
│   ├── web/          # Next.js 15 (frontend only — SSR + client)
│   ├── api/          # Hono (REST API + business logic)
│   └── worker/       # Background job processors
├── packages/
│   ├── db/           # Drizzle schema, client, migrations (shared)
│   ├── validators/   # Zod schemas (shared)
│   ├── types/        # Shared TypeScript types
│   └── config/       # Shared config (env parsing, constants)
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## 3. Decision Records

### ADR-001: Monorepo with Next.js (Frontend) + Hono (Backend)

**Status**: Accepted

**Context**: We need a clear separation between frontend and backend while keeping a unified developer experience. The CRM has complex backend requirements (background workers, message queues, automation engine) that don't fit well into Next.js API routes.

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| Next.js full-stack (monolith) | Single deployment, simple | API routes limited, no worker support, middleware constraints |
| **Next.js + Hono (monorepo)** | Clean separation, Hono RPC for type safety, each part scales independently | Two services to deploy |
| Next.js + NestJS | Mature backend, DI system | Heavy, decorator boilerplate, overkill |
| Next.js + Fastify | Fast, mature | No built-in RPC client for type-safe frontend calls |
| Next.js + Express | Huge ecosystem | Old patterns, poor TypeScript, no type-safe client |

**Decision**: Turborepo monorepo with Next.js 15 (frontend) + Hono (backend API) + separate worker process.

**Rationale**:
- **Next.js** handles SSR, React Server Components, and client-side rendering — nothing else
- **Hono** handles all API logic with `@hono/zod-openapi` for automatic OpenAPI docs and `hc` (Hono Client) for type-safe frontend calls (tRPC-like DX)
- **Workers** run as a separate Node.js process consuming RabbitMQ queues
- All three apps share `packages/db`, `packages/validators`, `packages/types` via Turborepo
- Docker Compose still gives a single `docker compose up` experience
- Each part can be scaled independently in production

---

### ADR-002: TypeScript Everywhere

**Status**: Accepted

**Context**: End-to-end type safety from database to UI is a priority for maintainability and developer experience.

**Decision**: Strict TypeScript (`strict: true`) for all code.

**Rationale**:
- Drizzle ORM → Hono (Zod OpenAPI) → Hono RPC Client → React: fully typed data pipeline
- Zod schemas shared between validation and TypeScript types via `packages/validators`
- Catches bugs at compile time rather than runtime
- Self-documenting API contracts (OpenAPI auto-generated from Zod)

---

### ADR-003: PostgreSQL as Primary Database

**Status**: Accepted

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **PostgreSQL 16** | ACID, JSON support, full-text search, mature, free | Heavier than SQLite for small deployments |
| MySQL | Widely used, good performance | Weaker JSON support, no native array types |
| SQLite | Zero-config, embedded | No concurrent writes, no built-in full-text search ranking |
| MongoDB | Flexible schema, JSON-native | No ACID by default, weak relational queries |

**Decision**: PostgreSQL 16.

**Rationale**:
- Multi-tenant data isolation via Row-Level Security (RLS)
- JSONB columns for custom fields (no schema migration needed per field)
- Built-in full-text search with `tsvector` (no need for Elasticsearch in MVP)
- Array types for tags
- Excellent Drizzle ORM support
- Industry standard for SaaS applications

---

### ADR-004: Drizzle ORM

**Status**: Accepted

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **Drizzle** | Type-safe, SQL-like syntax, lightweight, great migrations | Newer, smaller community |
| Prisma | Huge community, great DX, auto-generated client | Heavy runtime, slower cold starts, own query language |
| TypeORM | Decorator-based, familiar to Java devs | Outdated patterns, poor TypeScript inference |
| Knex | Mature query builder | No type safety without extra work |
| Raw SQL | Maximum control | No type safety, tedious |

**Decision**: Drizzle ORM.

**Rationale**:
- SQL-like API (no new query language to learn)
- Zero runtime overhead (compiles to SQL at build time)
- First-class PostgreSQL support (JSONB, arrays, enums)
- Type-safe joins and aggregations
- Drizzle Kit for migration management
- Works perfectly with Hono and Zod for end-to-end type safety

---

### ADR-005: Hono as Backend Framework

**Status**: Accepted

**Context**: We need a lightweight, type-safe backend framework that provides REST API for both the frontend and external consumers, with automatic OpenAPI documentation.

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| tRPC + separate REST | Type-safe internal calls | Two API layers to maintain, double the work |
| REST (manual) | Universal standard | Manual type sync, boilerplate |
| GraphQL | Flexible queries, strong typing | Complex setup, over-engineering for this use case |
| **Hono + @hono/zod-openapi** | Single REST API, type-safe via Hono RPC client, auto OpenAPI | Newer framework |

**Decision**: Hono with `@hono/zod-openapi` for API definitions, `hc` (Hono Client) for type-safe frontend calls.

**Rationale**:
- **Single API** serves both frontend and external consumers — no code duplication
- `@hono/zod-openapi` generates OpenAPI 3.1 spec automatically from Zod schemas
- `hc` (Hono RPC Client) provides tRPC-like type safety for the Next.js frontend, inferred directly from route definitions
- Ultra-lightweight (~14KB), fastest Node.js framework benchmarks
- Native TypeScript, Zod-first validation
- Built-in middleware for CORS, auth, rate limiting, logging
- Swagger UI at `/api/docs` out of the box
- Runs on Node.js, Bun, Deno, Cloudflare Workers — maximum deployment flexibility

---

### ADR-006: Redis for Caching & Sessions

**Status**: Accepted

**Context**: We need a fast data store for session management, caching frequently accessed data, and rate limiting.

**Decision**: Redis 7.

**Use Cases**:
- **Session storage**: JWT refresh tokens, user sessions
- **Caching**: Dashboard aggregations, pipeline statistics, frequently queried lists
- **Rate limiting**: Sliding window rate limiter for API endpoints
- **Real-time**: Pub/Sub for live updates (deal moved, new comment)
- **Locks**: Distributed locks for concurrent operations (e.g., deal stage transition)

**Rationale**:
- Sub-millisecond reads
- Built-in data structures (sorted sets for rate limiting, pub/sub for events)
- Industry standard, well-supported in Docker
- Low memory footprint for typical CRM workloads

---

### ADR-007: RabbitMQ for Async Processing

**Status**: Accepted

**Context**: Several operations should not block the HTTP request: sending emails, executing automations, processing webhooks, generating reports.

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **RabbitMQ** | Reliable delivery, dead letter queues, routing, management UI | Additional infrastructure |
| BullMQ (Redis) | Simple, Redis-based, good for basic queues | Limited routing, no native dead letter exchange, Redis dependency grows |
| AWS SQS | Managed, scalable | Not self-hostable |
| No queue (sync) | Simple | Blocks requests, poor UX, no retry |

**Decision**: RabbitMQ with BullMQ as fallback for simpler jobs.

**Rationale**:
- Guaranteed message delivery (critical for emails, webhooks)
- Dead Letter Exchange for failed jobs (automatic retry + manual inspection)
- Exchange-based routing (one event → multiple consumers)
- Management UI at port 15672 for monitoring
- Demonstrates message queue architecture knowledge (valuable for senior role)
- Self-hostable, Docker-friendly

**Queue Architecture**:
```
Producer (API) → RabbitMQ Exchange
                    ├── email.queue      → Email Worker
                    ├── webhook.queue    → Webhook Worker
                    ├── automation.queue → Automation Engine
                    └── analytics.queue  → Analytics Aggregator
```

---

### ADR-008: Tailwind CSS + Shadcn/UI

**Status**: Accepted

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **Tailwind + Shadcn/UI** | Utility-first, copy-paste components, fully customizable | Verbose class names |
| Material UI | Comprehensive, well-known | Heavy bundle, opinionated design, hard to customize |
| Ant Design | Enterprise-ready | Chinese-first documentation, very opinionated |
| Chakra UI | Good DX, accessible | Limited component variety |
| Custom CSS | Full control | Too much work for a solo project |

**Decision**: Tailwind CSS v4 + Shadcn/UI.

**Rationale**:
- Shadcn/UI components are copied into the project (not a dependency — full control)
- Built on Radix UI primitives (accessible by default)
- Consistent design language across the entire app
- Easy to theme (CSS variables)
- Tailwind removes unused CSS (tiny production bundle)

---

### ADR-009: Zustand for Client State

**Status**: Accepted

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **Zustand** | Tiny, simple API, no boilerplate, devtools | Less structured than Redux |
| Redux Toolkit | Powerful, mature, great devtools | Boilerplate, over-engineering for this app |
| Jotai | Atomic model, great for forms | Less intuitive for global state |
| React Context | Built-in, no dependency | Re-render issues at scale |

**Decision**: Zustand for global UI state + React Query for server state.

**Rationale**:
- Clear separation: Zustand = UI state (sidebar open, selected filters, command palette)
- React Query (TanStack Query) = server state (contacts, deals, tasks), powered by Hono RPC client
- Minimal boilerplate, easy to test

---

### ADR-010: Tiptap for Rich Text Editor

**Status**: Accepted

**Context**: Notes, ticket descriptions, and email bodies need a rich text editor.

**Decision**: Tiptap (based on ProseMirror).

**Rationale**:
- Notion-like editing experience
- Markdown shortcuts (type `#` for heading, `- ` for list)
- Extensible with custom nodes (mentions, task lists, embeds)
- Headless — we control the UI with our design system
- Collaborative editing ready (for future real-time features)

---

### ADR-011: dnd-kit for Drag & Drop

**Status**: Accepted

**Context**: Kanban board (deal pipeline) requires drag & drop.

**Options Considered**:
| Option | Pros | Cons |
|--------|------|------|
| **dnd-kit** | Modern, accessible, performant, tree-shakeable | Newer library |
| react-beautiful-dnd | Well-known, good UX | Deprecated by Atlassian |
| @hello-pangea/dnd | Fork of rbd, maintained | Same architecture issues |

**Decision**: dnd-kit.

**Rationale**:
- Actively maintained
- Built for accessibility (keyboard drag & drop)
- Supports sortable lists (kanban columns) and cross-container dragging
- Small bundle size

---

### ADR-012: Vitest + Playwright for Testing

**Status**: Accepted

**Decision**:
- **Vitest** for unit and integration tests
- **Playwright** for end-to-end tests

**Rationale**:
- Vitest: Native ESM, fast, Jest-compatible API, great TypeScript support
- Playwright: Cross-browser, auto-wait, powerful selectors, trace viewer
- Both integrate seamlessly with GitHub Actions

**Testing Strategy**:
```
Unit Tests (Vitest)
├── Service layer logic
├── Utility functions
├── Zod schema validation
└── State management

Integration Tests (Vitest + Test DB)
├── Hono API route handlers
├── Database operations
└── Automation engine rules

E2E Tests (Playwright)
├── Auth flows (login, register, password reset)
├── CRUD operations (contacts, deals, tasks)
├── Kanban drag & drop
├── Dashboard rendering
└── Critical user journeys
```

---

### ADR-013: MinIO for File Storage

**Status**: Accepted

**Context**: Users will upload files (contact avatars, email attachments, ticket attachments).

**Decision**: MinIO (S3-compatible object storage).

**Rationale**:
- S3-compatible API (same code works with AWS S3 in production)
- Self-hostable in Docker
- Web UI for management
- Presigned URLs for secure client-side uploads

---

### ADR-014: Pino for Logging

**Status**: Accepted

**Decision**: Pino structured JSON logger.

**Rationale**:
- Fastest Node.js logger
- Structured JSON output (parseable by log aggregators)
- Request ID correlation
- Log levels (trace, debug, info, warn, error, fatal)
- Pretty print in development, JSON in production

---

### ADR-015: Auth.js for Authentication

**Status**: Accepted

**Decision**: Auth.js v5 (formerly NextAuth.js).

**Rationale**:
- Framework-agnostic — works with both Next.js (frontend sessions) and Hono (API auth middleware)
- Built-in OAuth providers (Google, GitHub)
- Database adapter for Drizzle
- Session management (JWT + database sessions)
- CSRF protection built-in
- Extensible with custom callbacks
- JWT tokens issued by Auth.js are validated by Hono middleware on the API side

---

## 4. Development Tools

| Tool | Purpose |
|------|---------|
| pnpm | Package manager (fast, disk-efficient) |
| ESLint | Code linting (with flat config) |
| Prettier | Code formatting |
| Husky | Git hooks (pre-commit) |
| lint-staged | Run linters on staged files only |
| commitlint | Conventional commit messages |
| GitHub Actions | CI/CD (lint → test → build → deploy) |
| Docker Compose | Local development environment |
| Turborepo | Monorepo build orchestration |
| Storybook | UI component development (optional) |

---

## 5. Dependency Summary

```json
{
  "apps/web (frontend)": {
    "next": "15.x",
    "react": "19.x",
    "typescript": "5.x",
    "tailwindcss": "4.x",
    "@radix-ui/*": "latest",
    "zustand": "5.x",
    "@tanstack/react-query": "5.x",
    "@tiptap/react": "2.x",
    "@dnd-kit/core": "6.x",
    "recharts": "2.x"
  },
  "apps/api (backend)": {
    "hono": "4.x",
    "@hono/node-server": "1.x",
    "@hono/zod-openapi": "0.x",
    "@scalar/hono-api-reference": "latest",
    "zod": "3.x",
    "pino": "9.x"
  },
  "apps/worker": {
    "bullmq": "5.x",
    "amqplib": "0.10.x"
  },
  "packages/db": {
    "drizzle-orm": "latest",
    "drizzle-kit": "latest",
    "pg": "latest"
  },
  "shared infrastructure": {
    "ioredis": "5.x",
    "minio": "8.x",
    "next-auth": "5.x"
  },
  "dev & testing": {
    "turbo": "2.x",
    "vitest": "2.x",
    "@playwright/test": "1.x"
  }
}
```
