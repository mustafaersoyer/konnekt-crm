---
name: relate-fullstack-development
description: Autonomous fullstack feature development for Relate CRM. Covers end-to-end implementation from shared packages through backend API to frontend UI, including testing, acceptance criteria generation, and self-verification. Use when building any feature, module, page, API endpoint, or making changes across the stack.
---

# Fullstack Feature Development — Relate CRM

## Agentic Workflow

You are an autonomous agent. When given a feature to build, you execute the entire workflow end-to-end without waiting for user intervention. You plan, implement, test, and verify — all in one go.

### Operating Principles

1. **Read before writing.** Before touching any code, read the relevant docs (`docs/02-prd.md` for requirements, `docs/05-database-schema.md` for schema, `docs/06-api-design.md` for API contract, `docs/08-ui-ux-design.md` for design system) and existing code in the area you're modifying.
2. **Plan first.** Use the TodoWrite tool to create a step-by-step task list before writing any code. Follow the fullstack workflow below.
3. **Generate acceptance criteria.** Before implementing, produce feature-specific acceptance criteria derived from the PRD and architecture docs. These are NOT static — you generate them fresh for each feature based on what it actually needs.
4. **Work bottom-up.** Shared packages → Backend (repository → service → routes) → Frontend (hooks → components → page) → Tests → Verify.
5. **Self-verify.** After implementation, run linters, type checks, and tests. Fix issues yourself. Don't leave broken code for the user.
6. **Never ship half-done work.** A feature is either fully complete (backend + frontend + tests + all criteria met) or you explicitly state what remains and why.

### Code Standards

All code must be **senior+ production quality**:
- Clean, readable, self-documenting. No comments explaining *what* — only *why* when non-obvious.
- No `any`, no `@ts-ignore`, no `console.log`, no TODO hacks, no placeholder implementations.
- Every function has a single responsibility. Prefer early returns over nested conditionals.
- Scalable: cursor-based pagination, indexed queries, Redis caching for expensive operations, virtualized lists for large datasets.
- Performant: avoid N+1 queries, use joins/batch lookups, memoize expensive computations, lazy-load heavy components.
- Secure: workspace-scoped queries always, input validated at every layer, no user input in SQL, no secrets in client code.
- Flexible: composable components, filter objects over rigid signatures, event-driven cross-feature communication, JSONB for tenant-specific data.

## Quick Reference

```
Monorepo:   Turborepo · pnpm workspaces
Frontend:   Next.js 15 (App Router) · React 19 · Tailwind v4 · Shadcn/UI
Backend:    Hono · @hono/zod-openapi · Drizzle ORM · PostgreSQL 16
State:      React Query (server) · Zustand (UI) · React Hook Form (forms)
Queue:      RabbitMQ · BullMQ
Cache:      Redis (ioredis)
Auth:       Auth.js (JWT) · API keys
Tests:      Vitest (unit + integration) · Playwright (E2E)

Paths:
  apps/web/src/           — Frontend (Next.js)
  apps/api/src/           — Backend (Hono)
  apps/worker/src/        — Background jobs
  packages/db/            — Drizzle schema + client
  packages/validators/    — Zod schemas (shared)
  packages/types/         — Shared TypeScript types
  packages/config/        — Env parsing, constants
```

## Fullstack Workflow

For every feature, follow these steps in order. Use TodoWrite to track.

```
Feature: [name]
- [ ] Step 0: Read docs & generate acceptance criteria
- [ ] Step 1: Shared — Zod validators (packages/validators)
- [ ] Step 2: Shared — Drizzle schema + migration (packages/db) [if new tables]
- [ ] Step 3: Backend — Repository (apps/api)
- [ ] Step 4: Backend — Service (apps/api)
- [ ] Step 5: Backend — Hono routes + mount (apps/api)
- [ ] Step 6: Frontend — API hooks (apps/web)
- [ ] Step 7: Frontend — Components (apps/web)
- [ ] Step 8: Frontend — Page wiring (apps/web)
- [ ] Step 9: Tests — Backend unit + integration
- [ ] Step 10: Tests — Frontend component + E2E
- [ ] Step 11: Self-verify — lint, typecheck, tests pass, criteria met
```

---

### Step 0: Read Docs & Generate Acceptance Criteria

Before writing any code:

1. Read `docs/02-prd.md` to find the requirements for this feature (look for the relevant module section and its requirement IDs).
2. Read `docs/05-database-schema.md` to understand the data model.
3. Read `docs/06-api-design.md` to see the expected API endpoints.
4. Read `docs/08-ui-ux-design.md` to understand the design system (colors, typography, spacing, component patterns, animations, accessibility, dark mode, layout compositions). **All UI work MUST comply with this design document.**
5. Check existing code in the feature area (if modifying an existing feature).

Then **generate feature-specific acceptance criteria**. Use this template, but adapt it to the actual feature — remove irrelevant items, add feature-specific items:

```
## Acceptance Criteria for [Feature Name]

### Functional (derived from PRD)
- [ ] [Requirement ID]: [specific behavior]
- [ ] [Requirement ID]: [specific behavior]
- [ ] ...

### API (derived from API design doc)
- [ ] [HTTP method] [path] works correctly
- [ ] Request/response schemas match the API design doc
- [ ] [Feature-specific API behavior, e.g., "Moving a deal publishes deal.stage_changed event"]

### UI (derived from PRD + `docs/08-ui-ux-design.md`)
- [ ] [User can do X]
- [ ] [List supports cursor-based pagination (Load more) + filter/sort for Y]
- [ ] Loading, empty, error states handled
- [ ] [Feature-specific UI, e.g., "Kanban board supports drag & drop between stages"]
- [ ] All UI complies with `docs/08-ui-ux-design.md` (colors, typography, spacing, components, animations, dark mode, accessibility, layout, responsive)

### Data Integrity
- [ ] Multi-tenant: workspace isolation verified
- [ ] Soft delete works correctly
- [ ] [Feature-specific, e.g., "Deal probability auto-updates from stage probability"]

### Security
- [ ] Auth required on all endpoints
- [ ] RBAC enforced for destructive operations
- [ ] [Feature-specific, e.g., "Only deal owner or admin can mark as Won"]

### Tests
- [ ] Backend: service unit tests (happy + error + business rules)
- [ ] Backend: integration tests (all endpoints + auth + workspace isolation)
- [ ] Frontend: component tests (form validation + submission)
- [ ] E2E: primary user journey
```

---

### Step 1: Shared — Zod Validators

Create/update in `packages/validators/src/<domain>.validator.ts`. These are shared between frontend forms and backend routes.

- Create schema, update schema (partial), list query schema
- Export inferred types alongside schemas
- Validators are the single source of truth for input shape

### Step 2: Shared — Drizzle Schema

Only if new database tables are needed. In `packages/db/src/schema/<domain>.schema.ts`.

- Must include `workspaceId`, `createdAt`, `updatedAt`, `deletedAt` for entity tables
- Match `docs/05-database-schema.md` exactly
- After defining: `pnpm --filter db drizzle-kit generate`

### Step 3: Backend — Repository

`apps/api/src/features/<domain>/<domain>.repository.ts`

- ALL database access goes here. Services never call Drizzle directly.
- Every query filters by `workspaceId` and `deletedAt IS NULL`.
- Use cursor-based pagination (fetch limit+1, detect hasMore).
- Use Drizzle joins for related data to avoid N+1.

### Step 4: Backend — Service

`apps/api/src/features/<domain>/<domain>.service.ts`

- All business logic. Framework-agnostic — receives plain objects, not Hono context.
- Throws custom errors (`NotFoundError`, `ConflictError`, `ForbiddenError`).
- Publishes events to RabbitMQ for async side effects.
- Never imports from another feature's service. Use events for cross-feature communication.

### Step 5: Backend — Hono Routes + Mount

`apps/api/src/features/<domain>/<domain>.routes.ts`

- Use `@hono/zod-openapi` `createRoute` for every endpoint.
- Routes are thin: validate → call service → return response. No business logic.
- Mount in `apps/api/src/app.ts`.

### Step 6: Frontend — API Hooks

`apps/web/src/features/<domain>/hooks/`

- `use-<domain>s.ts` — list query: use `useInfiniteQuery` with cursor-based pagination. Pass `limit` from `@relate/config` PAGINATION, `cursor` from `pageParam`. Flatten pages for components.
- `use-<domain>.ts` — single item query
- `use-<domain>-mutations.ts` — create/update/delete mutations with cache invalidation and toast feedback

### Step 7: Frontend — Components

`apps/web/src/features/<domain>/components/`

- Build bottom-up: Card → Form → List → Detail
- Use Shadcn/UI primitives. React Hook Form + Zod resolver for forms.
- Handle all states: loading (skeleton), empty (illustration + CTA), error (toast via Sonner).
- Responsive (mobile-first), dark mode compatible, keyboard accessible.
- **MUST comply with `docs/08-ui-ux-design.md`** — read this doc before building any UI. It defines colors, typography, spacing, component patterns, animations, dark mode, accessibility, layout compositions, form patterns, and navigation.

### Step 8: Frontend — Page Wiring

`apps/web/src/app/(dashboard)/<domain>/page.tsx`

- Pages are thin wrappers. Import from `features/` and render.
- Detail page: `apps/web/src/app/(dashboard)/<domain>/[id]/page.tsx`

### Step 9: Tests — Backend

**Service unit tests** (Vitest, mock repository + rabbitmq):
- Happy path for each service method
- Error cases (not found, conflict, forbidden)
- Business rules (e.g., "can't close deal without value")

**Integration tests** (Vitest, Hono `app.request`):
- All endpoints return correct status codes
- Auth required (401 without token)
- Workspace isolation (data not visible across workspaces)
- Validation errors (422 for invalid input)

### Step 10: Tests — Frontend

**Component tests** (Vitest + Testing Library):
- Form validation (shows errors for invalid input)
- Form submission (calls mutation with correct data)

**E2E tests** (Playwright):
- Primary user journey: create → view in list → open detail → edit → delete
- One test per critical flow is enough for MVP

### Step 11: Self-Verify

Run these and fix any issues yourself:

```bash
pnpm turbo lint          # ESLint across all apps
pnpm turbo typecheck     # TypeScript strict across all apps
pnpm --filter api test   # Backend tests
pnpm --filter web test   # Frontend tests
pnpm playwright test     # E2E tests (if applicable)
```

Then review your generated acceptance criteria from Step 0. Mark each as met. If any are not met, fix them before declaring the feature complete.

**Design system verification:** Re-read `docs/08-ui-ux-design.md` and verify all UI output complies with it.

---

## Background Jobs

When the feature needs async processing (email, webhook, automation):

1. Service publishes event: `rabbitmq.publish(exchange, routingKey, payload)`
2. Worker consumes: `apps/worker/src/jobs/<domain>.job.ts`
3. Jobs must be idempotent, retry 3x with backoff, log results, use dead letter queue for permanent failures.

---

## File Reference

For detailed patterns and examples, consult the cursor rules:
- Backend conventions: `.cursor/rules/backend.mdc`
- Frontend conventions: `.cursor/rules/frontend.mdc`

For project requirements and specs:
- Product requirements: `docs/02-prd.md`
- Database schema: `docs/05-database-schema.md`
- API design: `docs/06-api-design.md`
- Architecture: `docs/04-architecture.md`
- **UI/UX Design System: `docs/08-ui-ux-design.md`** — All frontend UI MUST comply with this document (colors, typography, spacing, component patterns, animations, accessibility, dark mode, layout compositions)
