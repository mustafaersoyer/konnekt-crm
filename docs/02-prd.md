# Konnekt — Product Requirements Document (PRD)

## 1. Overview

This document defines the functional and non-functional requirements for Konnekt, organized by product module. Each feature is prioritized using MoSCoW method (Must, Should, Could, Won't for MVP).

---

## 2. Module: Authentication & Workspace

### 2.1 Authentication

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-01 | Email + password registration and login | Must |
| AUTH-02 | Google OAuth login | Must |
| AUTH-03 | GitHub OAuth login | Should |
| AUTH-04 | Email verification | Must |
| AUTH-05 | Password reset via email | Must |
| AUTH-06 | Two-factor authentication (TOTP) | Could |
| AUTH-07 | Session management (JWT + refresh tokens) | Must |
| AUTH-08 | Rate limiting on auth endpoints | Must |

### 2.2 Workspace & Multi-tenancy

| ID | Requirement | Priority |
|----|-------------|----------|
| WS-01 | Create workspace (organization) | Must |
| WS-02 | Invite members via email | Must |
| WS-03 | Role-based access: Owner, Admin, Member, Viewer | Must |
| WS-04 | Workspace settings (name, logo, timezone, currency) | Must |
| WS-05 | Switch between workspaces | Should |
| WS-06 | Remove/deactivate members | Must |
| WS-07 | Workspace-level audit log | Should |

---

## 3. Module: Contacts & Companies

### 3.1 Contacts

| ID | Requirement | Priority |
|----|-------------|----------|
| CON-01 | Create, read, update, delete contacts | Must |
| CON-02 | Contact fields: name, email, phone, title, company, source, tags | Must |
| CON-03 | Custom fields (text, number, date, select, multi-select, boolean) | Must |
| CON-04 | Contact avatar (upload or Gravatar) | Should |
| CON-05 | Link contacts to companies | Must |
| CON-06 | Link contacts to deals | Must |
| CON-07 | Activity timeline per contact (emails, notes, calls, meetings) | Must |
| CON-08 | Contact list with sort, filter, search | Must |
| CON-09 | Bulk actions (delete, tag, assign, export) | Should |
| CON-10 | CSV import/export | Must |
| CON-11 | Duplicate detection on create | Should |
| CON-12 | Contact detail page with tabbed layout | Must |
| CON-13 | vCard import/export | Could |

### 3.2 Companies

| ID | Requirement | Priority |
|----|-------------|----------|
| CMP-01 | Create, read, update, delete companies | Must |
| CMP-02 | Company fields: name, domain, industry, size, address, phone | Must |
| CMP-03 | Custom fields (same types as contacts) | Must |
| CMP-04 | Logo auto-fetch from domain (Clearbit/favicon) | Could |
| CMP-05 | List associated contacts under company | Must |
| CMP-06 | List associated deals under company | Must |
| CMP-07 | Company list with sort, filter, search | Must |
| CMP-08 | Company detail page with tabbed layout | Must |

---

## 4. Module: Deals & Pipeline

### 4.1 Pipeline Configuration

| ID | Requirement | Priority |
|----|-------------|----------|
| PIP-01 | Default pipeline with stages: Lead → Qualified → Proposal → Negotiation → Won/Lost | Must |
| PIP-02 | Create custom pipelines | Should |
| PIP-03 | Add, rename, reorder, delete stages per pipeline | Must |
| PIP-04 | Set probability percentage per stage | Should |
| PIP-05 | Stage color customization | Should |

### 4.2 Deals

| ID | Requirement | Priority |
|----|-------------|----------|
| DEAL-01 | Create, read, update, delete deals | Must |
| DEAL-02 | Deal fields: title, value, currency, stage, probability, expected close date, owner | Must |
| DEAL-03 | Custom fields | Should |
| DEAL-04 | Kanban board view (drag & drop between stages) | Must |
| DEAL-05 | List/table view with sort, filter, search | Must |
| DEAL-06 | Link deal to contact(s) and company | Must |
| DEAL-07 | Deal activity timeline | Must |
| DEAL-08 | Deal notes and comments | Must |
| DEAL-09 | Mark deal as Won or Lost with reason | Must |
| DEAL-10 | Deal value weighted by stage probability | Should |
| DEAL-11 | Bulk stage transitions | Could |
| DEAL-12 | Deal aging indicators (days in stage) | Should |

---

## 5. Module: Tasks & Activities

### 5.1 Tasks

| ID | Requirement | Priority |
|----|-------------|----------|
| TASK-01 | Create, read, update, delete tasks | Must |
| TASK-02 | Task fields: title, description, due date, priority, assignee, status | Must |
| TASK-03 | Link tasks to contacts, companies, or deals | Must |
| TASK-04 | Task status: To Do, In Progress, Done | Must |
| TASK-05 | Priority levels: Low, Medium, High, Urgent | Must |
| TASK-06 | My tasks view (filtered by current user) | Must |
| TASK-07 | Overdue task indicators | Must |
| TASK-08 | Task reminders (in-app notification) | Should |
| TASK-09 | Recurring tasks | Could |

### 5.2 Activities

| ID | Requirement | Priority |
|----|-------------|----------|
| ACT-01 | Log activity types: Note, Call, Email, Meeting | Must |
| ACT-02 | Activity linked to contact/company/deal | Must |
| ACT-03 | Rich text editor for notes (Markdown/Tiptap) | Must |
| ACT-04 | Activity feed (chronological, per entity) | Must |
| ACT-05 | Pinned/starred notes | Could |

---

## 6. Module: Tickets (Lightweight Helpdesk)

| ID | Requirement | Priority |
|----|-------------|----------|
| TKT-01 | Create, read, update, delete tickets | Must |
| TKT-02 | Ticket fields: subject, description, status, priority, assignee, contact | Must |
| TKT-03 | Ticket statuses: Open, In Progress, Waiting, Resolved, Closed | Must |
| TKT-04 | Priority: Low, Medium, High, Urgent | Must |
| TKT-05 | Internal comments (team-only) | Must |
| TKT-06 | Link ticket to contact and company | Must |
| TKT-07 | Ticket list with filters (status, priority, assignee) | Must |
| TKT-08 | Auto-assign on creation (round-robin) | Should |
| TKT-09 | SLA tracking (first response time, resolution time) | Could |
| TKT-10 | Canned/template responses | Should |
| TKT-11 | Email-to-ticket (inbound email creates ticket) | Could |
| TKT-12 | Customer portal (external ticket submission) | Could |

---

## 7. Module: Email

| ID | Requirement | Priority |
|----|-------------|----------|
| EMAIL-01 | Email templates with variable placeholders | Must |
| EMAIL-02 | Send email from contact/deal detail page | Must |
| EMAIL-03 | Email history per contact | Must |
| EMAIL-04 | SMTP configuration per workspace | Must |
| EMAIL-05 | Email open tracking (pixel tracking) | Should |
| EMAIL-06 | Bulk email send (to filtered contacts) | Could |
| EMAIL-07 | Email scheduling (send later) | Could |
| EMAIL-08 | Rich text email composer | Must |

---

## 8. Module: Automations

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTO-01 | Rule engine: WHEN [trigger] IF [condition] THEN [action] | Must |
| AUTO-02 | Triggers: deal stage changed, contact created, ticket created, task overdue | Must |
| AUTO-03 | Conditions: field equals, contains, greater than, is empty | Must |
| AUTO-04 | Actions: send email, create task, update field, send webhook, assign owner | Must |
| AUTO-05 | Automation builder UI (visual, step-by-step) | Must |
| AUTO-06 | Enable/disable automations | Must |
| AUTO-07 | Automation execution log | Must |
| AUTO-08 | Delay action (wait X minutes/hours/days before next step) | Should |
| AUTO-09 | Rate limiting on automation execution | Must |

---

## 9. Module: Dashboard & Analytics

| ID | Requirement | Priority |
|----|-------------|----------|
| DASH-01 | Overview dashboard as home page | Must |
| DASH-02 | KPI cards: total contacts, open deals, deal value, won revenue, open tickets | Must |
| DASH-03 | Pipeline funnel chart | Must |
| DASH-04 | Revenue over time (bar/line chart) | Must |
| DASH-05 | Deals won vs lost ratio | Should |
| DASH-06 | Activity leaderboard (per team member) | Should |
| DASH-07 | Tickets by status/priority chart | Should |
| DASH-08 | Upcoming tasks widget | Must |
| DASH-09 | Recent activity feed widget | Must |
| DASH-10 | Date range selector for all charts | Must |
| DASH-11 | Custom dashboard builder (drag & drop widgets) | Could |

---

## 10. Module: API & Integrations

| ID | Requirement | Priority |
|----|-------------|----------|
| API-01 | RESTful API for all entities (CRUD) | Must |
| API-02 | API key authentication (per workspace) | Must |
| API-03 | Rate limiting on API endpoints | Must |
| API-04 | Webhook system (configurable events → URL) | Must |
| API-05 | OpenAPI/Swagger documentation (auto-generated) | Must |
| API-06 | Pagination, sorting, filtering on all list endpoints | Must |
| API-07 | Batch operations (bulk create/update/delete) | Should |
| API-08 | GitHub integration (link PRs to tickets) | Could |
| API-09 | Slack integration (notifications) | Could |
| API-10 | Zapier/n8n compatible webhook format | Should |

---

## 11. Module: Settings & Administration

| ID | Requirement | Priority |
|----|-------------|----------|
| SET-01 | User profile (name, avatar, password change) | Must |
| SET-02 | Workspace settings (name, logo, timezone, default currency) | Must |
| SET-03 | Pipeline management | Must |
| SET-04 | Custom field management | Must |
| SET-05 | Team member management (invite, role change, remove) | Must |
| SET-06 | API key management (create, revoke, list) | Must |
| SET-07 | Webhook management | Must |
| SET-08 | Automation management | Must |
| SET-09 | Email/SMTP configuration | Must |
| SET-10 | Import/Export (CSV) | Must |
| SET-11 | Danger zone (delete workspace, export all data) | Must |

---

## 12. Non-Functional Requirements

### 12.1 Performance

| ID | Requirement |
|----|-------------|
| NFR-01 | Page load time < 2 seconds on standard connection |
| NFR-02 | API response time < 200ms for single entity operations |
| NFR-03 | List endpoints handle 10,000+ records with pagination |
| NFR-04 | Kanban board smooth at 500+ deals |
| NFR-05 | Dashboard renders within 3 seconds |

### 12.2 Security

| ID | Requirement |
|----|-------------|
| NFR-06 | All data isolated per workspace (multi-tenant) |
| NFR-07 | Passwords hashed with bcrypt (cost factor 12+) |
| NFR-08 | CSRF protection on all mutations |
| NFR-09 | XSS prevention (input sanitization + CSP headers) |
| NFR-10 | SQL injection prevention (parameterized queries via ORM) |
| NFR-11 | Rate limiting on all public endpoints |
| NFR-12 | HTTPS enforced in production |
| NFR-13 | CORS configuration per environment |
| NFR-14 | Audit log for sensitive operations |

### 12.3 Reliability

| ID | Requirement |
|----|-------------|
| NFR-15 | Health check endpoint (/api/health) |
| NFR-16 | Graceful shutdown handling |
| NFR-17 | Database connection pooling |
| NFR-18 | Retry logic for external service calls (email, webhooks) |
| NFR-19 | Dead letter queue for failed async jobs |

### 12.4 Observability

| ID | Requirement |
|----|-------------|
| NFR-20 | Structured JSON logging (pino) |
| NFR-21 | Request ID tracing across services |
| NFR-22 | Error tracking integration-ready (Sentry compatible) |
| NFR-23 | Prometheus-compatible metrics endpoint |

### 12.5 Developer Experience

| ID | Requirement |
|----|-------------|
| NFR-24 | Single command setup: `docker compose up` |
| NFR-25 | Seed data for development/demo |
| NFR-26 | Hot reload in development |
| NFR-27 | Comprehensive README with screenshots |
| NFR-28 | OpenAPI documentation auto-generated |
| NFR-29 | Type-safe API (end-to-end TypeScript) |
| NFR-30 | Pre-commit hooks (lint, format, type-check) |
