# Konnekt — Development Roadmap

## 1. Overview

This roadmap is organized into phases. Each phase has a clear goal and deliverables. The total estimated timeline for MVP (Phase 1-3) is **8 weeks**.

```
Phase 1 (Week 1-2)    Foundation & Infrastructure
Phase 2 (Week 3-5)    Core CRM Features
Phase 3 (Week 6-8)    Advanced Features & Polish
Phase 4 (Week 9+)     Post-MVP Enhancements
```

---

## 2. Phase 1 — Foundation & Infrastructure (Week 1-2)

**Goal**: A working app skeleton with auth, database, and deployment pipeline.

### Week 1: Project Setup

| Task | Details | Est. |
|------|---------|------|
| Initialize Turborepo monorepo | apps/web (Next.js), apps/api (Hono), packages/*, TypeScript strict mode, pnpm | 3h |
| Configure Tailwind CSS + Shadcn/UI | Install base components, configure theme, dark mode | 3h |
| Setup ESLint + Prettier + Husky | Flat config, lint-staged, commitlint | 2h |
| Docker Compose | PostgreSQL, Redis, RabbitMQ, MinIO containers | 3h |
| Drizzle ORM setup | Connection, client, migration config | 2h |
| Database schema — auth & workspace | users, accounts, sessions, workspaces, members tables | 4h |
| Run initial migration | Verify schema, seed script scaffolding | 1h |
| Environment config | .env.example, Zod-validated env parsing | 2h |
| Pino logger setup | Structured logging, request ID middleware | 1h |

### Week 2: Auth & App Shell

| Task | Details | Est. |
|------|---------|------|
| Auth.js integration | Credential + Google OAuth providers | 4h |
| Auth pages | Login, register, forgot password, verify email UI | 4h |
| Workspace creation flow | Post-registration workspace setup | 3h |
| Auth middleware | Session validation, workspace context injection | 3h |
| App shell layout | Sidebar, header, breadcrumbs, command palette shell | 4h |
| Hono API setup | Server, Zod OpenAPI routes, middleware, Hono RPC client | 3h |
| Redis client setup | Connection, cache helper, rate limiter | 2h |
| RabbitMQ connection | Connection manager, publisher helper, consumer base class | 3h |
| CI/CD pipeline | GitHub Actions: lint → type-check → test → build | 3h |
| Health check endpoint | `/api/health` with service connectivity checks | 1h |

### Phase 1 Deliverables
- [ ] User can register, login, and create a workspace
- [ ] Authenticated app shell with sidebar navigation
- [ ] Docker Compose runs full stack locally
- [ ] CI pipeline green on every push
- [ ] Health check reports all services connected

---

## 3. Phase 2 — Core CRM Features (Week 3-5)

**Goal**: Contact management, deal pipeline, tasks — the heart of the CRM.

### Week 3: Contacts & Companies

| Task | Details | Est. |
|------|---------|------|
| Contact database schema + migration | contacts, companies, contact_companies tables | 2h |
| Contact service layer | CRUD, search, filtering, pagination | 4h |
| Contact API routes | All contact Hono routes with Zod OpenAPI | 3h |
| Contact list page | DataTable with sort, filter, search, pagination | 6h |
| Contact detail page | Tabs: overview, activities, deals, tickets | 5h |
| Contact create/edit form | Form with validation, custom fields | 4h |
| Company CRUD | Full company management (same patterns as contacts) | 6h |
| Contact-Company linking | Associate contacts with companies | 2h |
| CSV import/export | Upload CSV, map columns, import; export filtered list | 4h |
| Full-text search | PostgreSQL tsvector search for contacts and companies | 3h |

### Week 4: Deals & Pipeline

| Task | Details | Est. |
|------|---------|------|
| Pipeline + stage + deal schema | Database tables + migration | 2h |
| Pipeline service layer | CRUD for pipelines, stages, deals | 4h |
| Pipeline + Deal API routes | All deal Hono routes including move/won/lost | 3h |
| Kanban board component | dnd-kit based drag & drop board | 8h |
| Deal card component | Compact card with value, contact, days in stage | 3h |
| Deal detail page | Tabs: overview, activities, tasks, timeline | 5h |
| Deal create/edit form | Form with pipeline/stage selection | 3h |
| Deal list/table view | Alternative table view with filters | 4h |
| Default pipeline seeding | Create default pipeline on workspace creation | 1h |
| Stage reordering | Drag & drop stage order in settings | 2h |

### Week 5: Tasks & Activities

| Task | Details | Est. |
|------|---------|------|
| Task schema + migration | tasks table | 1h |
| Task service + API routes | CRUD, complete, assign, filter | 3h |
| Task list page | Filterable list: my tasks, overdue, by status | 4h |
| Task create/edit | Quick-add from anywhere + full form | 3h |
| Activity schema + migration | activities table | 1h |
| Activity service + router | Log activity, list by entity | 3h |
| Activity timeline component | Chronological feed with icons per type | 4h |
| Rich text editor (Tiptap) | For notes and activity body | 4h |
| Workspace member invite flow | Email invitation, accept link, role assignment | 4h |
| RBAC middleware | Permission checks per role in Hono middleware | 3h |

### Phase 2 Deliverables
- [ ] Full contact and company management with search
- [ ] Working Kanban pipeline with drag & drop
- [ ] Task management linked to contacts/deals
- [ ] Activity timeline on every entity
- [ ] Rich text editor for notes
- [ ] CSV import/export
- [ ] Team member invitation and role management

---

## 4. Phase 3 — Advanced Features & Polish (Week 6-8)

**Goal**: Dashboard, tickets, automations, API, deployment-ready.

### Week 6: Tickets & Email

| Task | Details | Est. |
|------|---------|------|
| Ticket schema + migration | tickets, ticket_comments tables | 2h |
| Ticket service + API routes | CRUD, assign, resolve, close, comments | 4h |
| Ticket list page | Filterable by status, priority, assignee | 4h |
| Ticket detail page | Conversation thread, internal comments | 5h |
| Canned responses | Template responses for quick replies | 3h |
| Email template system | Create/edit templates with variable placeholders | 4h |
| SMTP configuration | Workspace-level SMTP settings | 2h |
| Email sending service | Send via SMTP through RabbitMQ queue | 3h |
| Email worker | Consumer that processes email.send queue messages | 3h |

### Week 7: Automations & Webhooks

| Task | Details | Est. |
|------|---------|------|
| Automation schema + migration | automations, automation_logs tables | 2h |
| Automation engine | Rule evaluator: trigger → condition → action | 6h |
| Automation builder UI | Step-by-step form: trigger, conditions, actions | 6h |
| Automation worker | RabbitMQ consumer for automation.evaluate | 3h |
| Automation execution logging | Log every execution with result | 2h |
| Webhook schema + migration | webhooks, webhook_deliveries tables | 1h |
| Webhook service | Register, deliver (with retry), log | 4h |
| Webhook worker | RabbitMQ consumer with exponential backoff retry | 3h |
| API key management | Generate, list, revoke keys in settings | 3h |
| OpenAPI documentation | Auto-generated Swagger UI from Hono Zod OpenAPI routes | 3h |

### Week 8: Dashboard, Polish & Launch Prep

| Task | Details | Est. |
|------|---------|------|
| Dashboard overview page | KPI cards, recent activity, upcoming tasks | 5h |
| Pipeline funnel chart | Visual funnel using Recharts | 3h |
| Revenue chart | Bar/line chart for revenue over time | 3h |
| Analytics service | Aggregation queries with Redis caching | 4h |
| Notification system | In-app notifications, bell icon with badge | 4h |
| Command palette (Cmd+K) | Global search + quick actions | 5h |
| Keyboard shortcuts | Navigate, create, search with keyboard | 3h |
| Dark mode | Full dark mode support via Tailwind | 3h |
| Seed data script | Realistic demo data for all entities | 3h |
| OpenAPI documentation | Auto-generated Swagger UI at /api/docs | 3h |
| Audit log viewer | Settings page showing workspace audit trail | 3h |
| README.md | Screenshots, GIF demo, badges, quick start | 4h |
| Docker production build | Multi-stage Dockerfile, optimized image | 3h |
| Docker Hub / GHCR publish | GitHub Action for publishing Docker image | 2h |

### Phase 3 Deliverables
- [ ] Ticket management system with comments
- [ ] Email templates and sending
- [ ] Working automation engine with visual builder
- [ ] Webhook system with retry and delivery logs
- [ ] REST API with OpenAPI documentation
- [ ] Dashboard with charts and KPIs
- [ ] Command palette and keyboard navigation
- [ ] Dark mode
- [ ] Production-ready Docker image
- [ ] Comprehensive README with demo

---

## 5. Phase 4 — Post-MVP Enhancements (Week 9+)

These features are added incrementally after the initial release.

| Priority | Feature | Effort |
|----------|---------|--------|
| High | Real-time updates (SSE) — live pipeline, notifications | 1 week |
| High | Custom fields UI — define and use custom fields per entity | 3 days |
| High | Bulk actions — select multiple, tag, assign, delete, move | 3 days |
| Medium | Email open/click tracking | 2 days |
| Medium | Contact duplicate detection | 2 days |
| Medium | Recurring tasks | 2 days |
| Medium | Slack integration (notifications) | 2 days |
| Medium | GitHub integration (PRs ↔ tickets) | 3 days |
| Medium | i18n (English, German, Turkish, French) | 3 days |
| Low | Custom dashboard builder (drag & drop widgets) | 1 week |
| Low | CLI tool (`konnekt contacts list`) | 3 days |
| Low | Jira import | 3 days |
| Low | Mobile-responsive design overhaul | 3 days |
| Low | SLA tracking for tickets | 2 days |
| Low | Time tracking on tasks/tickets | 2 days |
| Low | Customer portal (external ticket submission) | 1 week |

---

## 6. Testing Strategy per Phase

| Phase | Test Focus | Tools |
|-------|-----------|-------|
| Phase 1 | Infrastructure, auth flows | Vitest (unit), Playwright (auth E2E) |
| Phase 2 | Service layer CRUD, Hono API routes | Vitest (integration with test DB) |
| Phase 3 | Automation engine, webhook delivery, full workflows | Vitest (unit), Playwright (E2E journeys) |
| Post-MVP | Regression, performance | Playwright, k6 (load testing) |

**Coverage Target**: 80%+ for service layer, 60%+ overall.

---

## 7. Release Strategy

| Version | Content | When |
|---------|---------|------|
| `v0.1.0-alpha` | Auth + workspace + app shell | End of Phase 1 |
| `v0.2.0-alpha` | Contacts, companies, deals, tasks | End of Phase 2 |
| `v1.0.0` | Full MVP — all modules, docs, Docker | End of Phase 3 |
| `v1.1.0` | Real-time, custom fields, bulk actions | Phase 4 first batch |
| `v1.2.0` | Integrations (Slack, GitHub) | Phase 4 second batch |

**Versioning**: Semantic Versioning (SemVer)
**Changelog**: Auto-generated from conventional commits using `changesets` or `semantic-release`.

---

## 8. Launch Checklist

### Before Going Public
- [ ] README with screenshots, GIF demo, architecture diagram
- [ ] LICENSE (MIT)
- [ ] CONTRIBUTING.md with setup instructions
- [ ] CODE_OF_CONDUCT.md
- [ ] .env.example with all required variables documented
- [ ] `docker compose up` works from clean clone
- [ ] Seed data creates a realistic demo workspace
- [ ] Live demo deployed (Vercel + Railway or similar)
- [ ] OpenAPI docs at /api/docs
- [ ] All CI checks passing (lint, type-check, test, build)
- [ ] No hardcoded secrets or credentials
- [ ] Security headers configured (CSP, HSTS, etc.)

### Launch Activities
- [ ] GitHub repository description + topics + social preview image
- [ ] Product Hunt launch
- [ ] Hacker News "Show HN" post
- [ ] Dev.to / Hashnode article: "I built an open-source HubSpot alternative"
- [ ] Twitter/X thread with GIF demo
- [ ] Reddit: r/selfhosted, r/opensource, r/webdev
- [ ] Discord community setup
