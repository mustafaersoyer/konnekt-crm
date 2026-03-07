# Konnekt — API Design Document

## 1. Overview

Konnekt exposes a single unified REST API built with **Hono** and `@hono/zod-openapi`:

| Consumer | Auth | Access Method |
|----------|------|---------------|
| **Frontend (Next.js)** | Session cookie (Auth.js JWT) | Hono RPC Client (`hc`) — type-safe, zero codegen |
| **External integrations** | API key (`X-API-Key` header) | Standard REST — OpenAPI 3.1 / Swagger documented |

One API, two auth methods, no code duplication.

---

## 2. REST API Design Principles

- **Base URL**: `/api/v1`
- **Versioning**: URL path (`/v1/`, `/v2/`)
- **Format**: JSON request/response
- **Authentication**: API key in `X-API-Key` header
- **Workspace**: Derived from API key (each key belongs to a workspace)
- **Pagination**: Cursor-based (`?cursor=xxx&limit=50`)
- **Sorting**: `?sort=created_at&order=desc`
- **Filtering**: `?status=open&priority=high&owner_id=uuid`
- **Errors**: RFC 7807 Problem Details format
- **Rate Limiting**: 100 req/min per API key (configurable)

---

## 3. Authentication

### 3.1 API Key Authentication (REST)

```
GET /api/v1/contacts
X-API-Key: knk_live_a1b2c3d4e5f6...
```

- Keys prefixed with `knk_live_` (production) or `knk_test_` (sandbox)
- Keys are hashed (SHA-256) before storage
- Only the prefix is stored in plain text for identification
- Scopes: `read`, `write`, `admin`

### 3.2 Session Authentication (Frontend)

- Auth.js session cookie (JWT)
- CSRF token validation
- Workspace ID from request header or cookie
- Hono middleware validates JWT and attaches user context

---

## 4. Common Response Patterns

### 4.1 Single Resource

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "created_at": "2026-01-15T10:30:00Z",
    "updated_at": "2026-01-15T10:30:00Z"
  }
}
```

### 4.2 List (Paginated)

```json
{
  "data": [
    { "id": "...", "first_name": "John", ... },
    { "id": "...", "first_name": "Jane", ... }
  ],
  "pagination": {
    "total": 1250,
    "limit": 50,
    "cursor": "eyJpZCI6IjU1MGU4NDAw...",
    "has_more": true
  }
}
```

### 4.3 Error Response (RFC 7807)

```json
{
  "type": "https://konnekt.dev/errors/validation",
  "title": "Validation Error",
  "status": 422,
  "detail": "The request body contains invalid fields.",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format",
      "code": "invalid_format"
    }
  ],
  "instance": "/api/v1/contacts",
  "request_id": "req_abc123"
}
```

### 4.4 Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1706886400
Retry-After: 30
```

---

## 5. REST API Endpoints

### 5.1 Contacts

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/contacts` | List contacts (paginated, filterable) |
| `POST` | `/api/v1/contacts` | Create a contact |
| `GET` | `/api/v1/contacts/:id` | Get a contact |
| `PATCH` | `/api/v1/contacts/:id` | Update a contact |
| `DELETE` | `/api/v1/contacts/:id` | Soft delete a contact |
| `GET` | `/api/v1/contacts/:id/activities` | List contact activities |
| `GET` | `/api/v1/contacts/:id/deals` | List contact deals |
| `GET` | `/api/v1/contacts/:id/tickets` | List contact tickets |
| `POST` | `/api/v1/contacts/import` | Import contacts from CSV |
| `GET` | `/api/v1/contacts/export` | Export contacts to CSV |

#### Query Parameters for `GET /api/v1/contacts`

| Parameter | Type | Example | Description |
|-----------|------|---------|-------------|
| `cursor` | string | `eyJpZCI6...` | Pagination cursor |
| `limit` | integer | `50` | Items per page (max 100) |
| `sort` | string | `created_at` | Sort field |
| `order` | string | `desc` | Sort order (asc/desc) |
| `search` | string | `john doe` | Full-text search |
| `email` | string | `john@example.com` | Filter by email |
| `owner_id` | uuid | `550e...` | Filter by owner |
| `tags` | string | `vip,enterprise` | Filter by tags (comma-separated) |
| `created_after` | ISO date | `2026-01-01` | Created after date |
| `created_before` | ISO date | `2026-12-31` | Created before date |

#### Create Contact Request

```
POST /api/v1/contacts
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+49 170 1234567",
  "title": "CTO",
  "company_id": "550e8400-e29b-41d4-a716-446655440000",
  "source": "website",
  "tags": ["enterprise", "germany"],
  "owner_id": "660e8400-e29b-41d4-a716-446655440000",
  "custom_fields": {
    "linkedin_url": "https://linkedin.com/in/johndoe",
    "department": "Engineering"
  }
}
```

---

### 5.2 Companies

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/companies` | List companies |
| `POST` | `/api/v1/companies` | Create a company |
| `GET` | `/api/v1/companies/:id` | Get a company |
| `PATCH` | `/api/v1/companies/:id` | Update a company |
| `DELETE` | `/api/v1/companies/:id` | Soft delete a company |
| `GET` | `/api/v1/companies/:id/contacts` | List company contacts |
| `GET` | `/api/v1/companies/:id/deals` | List company deals |

---

### 5.3 Deals

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/deals` | List deals |
| `POST` | `/api/v1/deals` | Create a deal |
| `GET` | `/api/v1/deals/:id` | Get a deal |
| `PATCH` | `/api/v1/deals/:id` | Update a deal |
| `DELETE` | `/api/v1/deals/:id` | Soft delete a deal |
| `POST` | `/api/v1/deals/:id/move` | Move deal to a different stage |
| `POST` | `/api/v1/deals/:id/won` | Mark deal as won |
| `POST` | `/api/v1/deals/:id/lost` | Mark deal as lost |
| `GET` | `/api/v1/deals/:id/activities` | List deal activities |

#### Move Deal Request

```
POST /api/v1/deals/:id/move
Content-Type: application/json

{
  "stage_id": "770e8400-e29b-41d4-a716-446655440000",
  "position": 2
}
```

---

### 5.4 Pipelines

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/pipelines` | List pipelines |
| `POST` | `/api/v1/pipelines` | Create a pipeline |
| `GET` | `/api/v1/pipelines/:id` | Get pipeline with stages |
| `PATCH` | `/api/v1/pipelines/:id` | Update a pipeline |
| `DELETE` | `/api/v1/pipelines/:id` | Delete a pipeline |
| `POST` | `/api/v1/pipelines/:id/stages` | Add a stage |
| `PATCH` | `/api/v1/pipelines/:id/stages/:stageId` | Update a stage |
| `DELETE` | `/api/v1/pipelines/:id/stages/:stageId` | Delete a stage |
| `POST` | `/api/v1/pipelines/:id/stages/reorder` | Reorder stages |

---

### 5.5 Tasks

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/tasks` | List tasks |
| `POST` | `/api/v1/tasks` | Create a task |
| `GET` | `/api/v1/tasks/:id` | Get a task |
| `PATCH` | `/api/v1/tasks/:id` | Update a task |
| `DELETE` | `/api/v1/tasks/:id` | Delete a task |
| `POST` | `/api/v1/tasks/:id/complete` | Mark task as done |

#### Query Parameters for `GET /api/v1/tasks`

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | enum | `todo`, `in_progress`, `done` |
| `priority` | enum | `low`, `medium`, `high`, `urgent` |
| `assignee_id` | uuid | Filter by assignee |
| `deal_id` | uuid | Filter by linked deal |
| `contact_id` | uuid | Filter by linked contact |
| `due_before` | ISO date | Tasks due before date |
| `overdue` | boolean | Only overdue tasks |

---

### 5.6 Tickets

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/tickets` | List tickets |
| `POST` | `/api/v1/tickets` | Create a ticket |
| `GET` | `/api/v1/tickets/:id` | Get a ticket |
| `PATCH` | `/api/v1/tickets/:id` | Update a ticket |
| `DELETE` | `/api/v1/tickets/:id` | Delete a ticket |
| `POST` | `/api/v1/tickets/:id/comments` | Add a comment |
| `GET` | `/api/v1/tickets/:id/comments` | List comments |
| `POST` | `/api/v1/tickets/:id/assign` | Assign ticket |
| `POST` | `/api/v1/tickets/:id/resolve` | Resolve ticket |
| `POST` | `/api/v1/tickets/:id/close` | Close ticket |

---

### 5.7 Activities

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/activities` | List activities (filterable by entity) |
| `POST` | `/api/v1/activities` | Log an activity |
| `GET` | `/api/v1/activities/:id` | Get an activity |
| `DELETE` | `/api/v1/activities/:id` | Delete an activity |

---

### 5.8 Automations

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/automations` | List automations |
| `POST` | `/api/v1/automations` | Create an automation |
| `GET` | `/api/v1/automations/:id` | Get an automation |
| `PATCH` | `/api/v1/automations/:id` | Update an automation |
| `DELETE` | `/api/v1/automations/:id` | Delete an automation |
| `POST` | `/api/v1/automations/:id/activate` | Activate |
| `POST` | `/api/v1/automations/:id/deactivate` | Deactivate |
| `GET` | `/api/v1/automations/:id/logs` | Execution logs |

---

### 5.9 Dashboard & Analytics

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/analytics/overview` | KPI summary |
| `GET` | `/api/v1/analytics/pipeline` | Pipeline funnel data |
| `GET` | `/api/v1/analytics/revenue` | Revenue over time |
| `GET` | `/api/v1/analytics/activities` | Activity stats per user |
| `GET` | `/api/v1/analytics/tickets` | Ticket stats |

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `period` | enum | `7d`, `30d`, `90d`, `12m`, `custom` |
| `start_date` | ISO date | Start of custom range |
| `end_date` | ISO date | End of custom range |
| `pipeline_id` | uuid | Filter by pipeline |

---

### 5.10 Webhooks

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/webhooks` | List webhooks |
| `POST` | `/api/v1/webhooks` | Create a webhook |
| `GET` | `/api/v1/webhooks/:id` | Get a webhook |
| `PATCH` | `/api/v1/webhooks/:id` | Update a webhook |
| `DELETE` | `/api/v1/webhooks/:id` | Delete a webhook |
| `GET` | `/api/v1/webhooks/:id/deliveries` | Delivery history |
| `POST` | `/api/v1/webhooks/:id/test` | Send test event |

#### Webhook Event Types

```
contact.created    contact.updated    contact.deleted
company.created    company.updated    company.deleted
deal.created       deal.updated       deal.deleted
deal.stage_changed deal.won           deal.lost
task.created       task.completed
ticket.created     ticket.resolved    ticket.closed
```

#### Webhook Payload Format

```json
{
  "id": "evt_abc123",
  "type": "deal.stage_changed",
  "workspace_id": "ws_xyz789",
  "timestamp": "2026-03-06T14:30:00Z",
  "data": {
    "deal": {
      "id": "550e8400-...",
      "title": "Enterprise deal",
      "value": 50000,
      "stage": { "id": "...", "name": "Negotiation" },
      "previous_stage": { "id": "...", "name": "Proposal" }
    }
  }
}
```

Webhook signature verification:
```
X-Konnekt-Signature: sha256=a1b2c3d4...
```

---

### 5.11 Workspace & Settings

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/workspace` | Get current workspace |
| `PATCH` | `/api/v1/workspace` | Update workspace settings |
| `GET` | `/api/v1/workspace/members` | List members |
| `POST` | `/api/v1/workspace/members/invite` | Invite member |
| `PATCH` | `/api/v1/workspace/members/:id` | Update member role |
| `DELETE` | `/api/v1/workspace/members/:id` | Remove member |
| `GET` | `/api/v1/workspace/api-keys` | List API keys |
| `POST` | `/api/v1/workspace/api-keys` | Create API key |
| `DELETE` | `/api/v1/workspace/api-keys/:id` | Revoke API key |

---

### 5.12 System

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check (no auth) |
| `GET` | `/api/v1/me` | Current user info |

#### Health Check Response

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 86400,
  "services": {
    "database": "connected",
    "redis": "connected",
    "rabbitmq": "connected",
    "storage": "connected"
  }
}
```

---

## 6. Hono Route Structure

All routes are defined in feature modules using `@hono/zod-openapi`, which simultaneously provides:
- Runtime request/response validation (Zod)
- OpenAPI 3.1 spec generation (automatic)
- Type-safe client inference (Hono RPC)

```
apps/api/src/app.ts mounts:

/api/v1/contacts/*          ← features/contacts/contact.routes.ts
/api/v1/companies/*         ← features/companies/company.routes.ts
/api/v1/deals/*             ← features/deals/deal.routes.ts
/api/v1/pipelines/*         ← features/pipelines/pipeline.routes.ts
/api/v1/tasks/*             ← features/tasks/task.routes.ts
/api/v1/tickets/*           ← features/tickets/ticket.routes.ts
/api/v1/activities/*        ← features/activities/activity.routes.ts
/api/v1/automations/*       ← features/automations/automation.routes.ts
/api/v1/analytics/*         ← features/analytics/analytics.routes.ts
/api/v1/webhooks/*          ← features/webhooks/webhook.routes.ts
/api/v1/workspace/*         ← features/workspace/workspace.routes.ts
/api/v1/me                  ← features/auth/auth.routes.ts
/api/health                 ← health check (no auth)
/api/docs                   ← Swagger UI (auto-generated)
/api/docs/openapi.json      ← OpenAPI 3.1 spec
```

---

## 7. OpenAPI Documentation

Auto-generated from Zod schemas via `@hono/zod-openapi`. Each route definition includes request params, body, query, and response schemas — the OpenAPI spec is derived directly from these.

Available at: `/api/docs` (Scalar API Reference) and `/api/docs/openapi.json` (raw spec).

Includes:
- All REST endpoints with request/response schemas
- Authentication methods (API key + session cookie)
- Error response formats (RFC 7807)
- Webhook event schemas
- Rate limit information
