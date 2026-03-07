# Konnekt — Database Schema Design

## 1. Overview

- **Database**: PostgreSQL 16
- **ORM**: Drizzle ORM
- **Multi-tenancy**: Shared schema, `workspace_id` column on every tenant table
- **Custom fields**: JSONB columns (no dynamic schema migrations)
- **Soft deletes**: `deleted_at` timestamp on all entity tables
- **Audit**: `created_at`, `updated_at` on all tables, plus dedicated audit_logs table

---

## 2. Entity Relationship Diagram

```
┌──────────────┐     ┌───────────────────┐     ┌──────────────┐
│    users     │────<│ workspace_members  │>────│  workspaces  │
└──────┬───────┘     └───────────────────┘     └──────┬───────┘
       │                                              │
       │  ┌───────────────────────────────────────────┤
       │  │                                           │
       │  │  ┌────────────┐     ┌──────────────┐     │
       │  ├──│  contacts  │────<│contact_company│>────┤
       │  │  └─────┬──────┘     └──────────────┘     │
       │  │        │                                  │
       │  │        │            ┌──────────────┐     │
       │  ├────────────────────<│  companies   │>────┤
       │  │        │            └──────────────┘     │
       │  │        │                                  │
       │  │  ┌─────┴──────┐                          │
       │  ├──│   deals    │──────────────────────────┤
       │  │  └─────┬──────┘                          │
       │  │        │                                  │
       │  │  ┌─────┴──────┐                          │
       │  ├──│   tasks    │──────────────────────────┤
       │  │  └────────────┘                          │
       │  │                                           │
       │  │  ┌────────────┐                          │
       │  ├──│  tickets   │──────────────────────────┤
       │  │  └────────────┘                          │
       │  │                                           │
       │  │  ┌────────────┐                          │
       │  ├──│ activities │──────────────────────────┤
       │  │  └────────────┘                          │
       │  │                                           │
       │  │  ┌────────────┐                          │
       │  └──│ automations│──────────────────────────┘
       │     └────────────┘
       │
       │     ┌────────────┐
       └────<│  sessions  │
             └────────────┘
```

---

## 3. Table Definitions

### 3.1 Auth & Identity

#### `users`
```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL UNIQUE,
    email_verified  TIMESTAMP,
    password_hash   VARCHAR(255),
    name            VARCHAR(255) NOT NULL,
    avatar_url      TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    last_login_at   TIMESTAMP,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

#### `accounts` (OAuth providers)
```sql
CREATE TABLE accounts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider            VARCHAR(50) NOT NULL,       -- 'google', 'github'
    provider_account_id VARCHAR(255) NOT NULL,
    access_token        TEXT,
    refresh_token       TEXT,
    expires_at          INTEGER,
    token_type          VARCHAR(50),
    scope               TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),

    UNIQUE(provider, provider_account_id)
);

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
```

#### `sessions`
```sql
CREATE TABLE sessions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    expires_at    TIMESTAMP NOT NULL,
    ip_address    INET,
    user_agent    TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_token ON sessions(session_token);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
```

---

### 3.2 Workspace & Membership

#### `workspaces`
```sql
CREATE TABLE workspaces (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(100) NOT NULL UNIQUE,
    logo_url        TEXT,
    timezone        VARCHAR(50) NOT NULL DEFAULT 'UTC',
    default_currency VARCHAR(3) NOT NULL DEFAULT 'EUR',
    settings        JSONB NOT NULL DEFAULT '{}',
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workspaces_slug ON workspaces(slug);
```

#### `workspace_members`
```sql
CREATE TYPE member_role AS ENUM ('owner', 'admin', 'member', 'viewer');

CREATE TABLE workspace_members (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role         member_role NOT NULL DEFAULT 'member',
    invited_by   UUID REFERENCES users(id),
    joined_at    TIMESTAMP NOT NULL DEFAULT NOW(),

    UNIQUE(workspace_id, user_id)
);

CREATE INDEX idx_wm_workspace ON workspace_members(workspace_id);
CREATE INDEX idx_wm_user ON workspace_members(user_id);
```

#### `workspace_invitations`
```sql
CREATE TABLE workspace_invitations (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email        VARCHAR(255) NOT NULL,
    role         member_role NOT NULL DEFAULT 'member',
    token        VARCHAR(255) NOT NULL UNIQUE,
    invited_by   UUID NOT NULL REFERENCES users(id),
    expires_at   TIMESTAMP NOT NULL,
    accepted_at  TIMESTAMP,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

### 3.3 Contacts & Companies

#### `contacts`
```sql
CREATE TABLE contacts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    first_name    VARCHAR(255) NOT NULL,
    last_name     VARCHAR(255),
    email         VARCHAR(255),
    phone         VARCHAR(50),
    title         VARCHAR(255),
    source        VARCHAR(100),
    avatar_url    TEXT,
    tags          TEXT[] DEFAULT '{}',
    custom_fields JSONB NOT NULL DEFAULT '{}',
    owner_id      UUID REFERENCES users(id),
    deleted_at    TIMESTAMP,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contacts_workspace ON contacts(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_contacts_email ON contacts(workspace_id, email);
CREATE INDEX idx_contacts_owner ON contacts(workspace_id, owner_id);
CREATE INDEX idx_contacts_tags ON contacts USING GIN(tags);
CREATE INDEX idx_contacts_custom ON contacts USING GIN(custom_fields);
CREATE INDEX idx_contacts_search ON contacts USING GIN(
    to_tsvector('simple', coalesce(first_name, '') || ' ' || coalesce(last_name, '') || ' ' || coalesce(email, ''))
);
```

#### `companies`
```sql
CREATE TABLE companies (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    industry      VARCHAR(100),
    size          VARCHAR(50),
    address       TEXT,
    phone         VARCHAR(50),
    logo_url      TEXT,
    tags          TEXT[] DEFAULT '{}',
    custom_fields JSONB NOT NULL DEFAULT '{}',
    owner_id      UUID REFERENCES users(id),
    deleted_at    TIMESTAMP,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_companies_workspace ON companies(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_companies_domain ON companies(workspace_id, domain);
CREATE INDEX idx_companies_search ON companies USING GIN(
    to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(domain, ''))
);
```

#### `contact_companies` (many-to-many)
```sql
CREATE TABLE contact_companies (
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    PRIMARY KEY (contact_id, company_id)
);
```

---

### 3.4 Deals & Pipeline

#### `pipelines`
```sql
CREATE TABLE pipelines (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    is_default   BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
```

#### `pipeline_stages`
```sql
CREATE TABLE pipeline_stages (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id  UUID NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    color        VARCHAR(7) NOT NULL DEFAULT '#6B7280',
    probability  INTEGER NOT NULL DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
    position     INTEGER NOT NULL DEFAULT 0,
    is_won       BOOLEAN NOT NULL DEFAULT false,
    is_lost      BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stages_pipeline ON pipeline_stages(pipeline_id, position);
```

#### `deals`
```sql
CREATE TABLE deals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    pipeline_id     UUID NOT NULL REFERENCES pipelines(id),
    stage_id        UUID NOT NULL REFERENCES pipeline_stages(id),
    title           VARCHAR(255) NOT NULL,
    value           DECIMAL(15, 2),
    currency        VARCHAR(3) NOT NULL DEFAULT 'EUR',
    expected_close   DATE,
    probability      INTEGER DEFAULT 0,
    position         INTEGER NOT NULL DEFAULT 0,
    contact_id       UUID REFERENCES contacts(id),
    company_id       UUID REFERENCES companies(id),
    owner_id         UUID REFERENCES users(id),
    won_at           TIMESTAMP,
    lost_at          TIMESTAMP,
    lost_reason      TEXT,
    custom_fields    JSONB NOT NULL DEFAULT '{}',
    deleted_at       TIMESTAMP,
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_deals_workspace ON deals(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_deals_pipeline_stage ON deals(pipeline_id, stage_id, position);
CREATE INDEX idx_deals_contact ON deals(contact_id);
CREATE INDEX idx_deals_company ON deals(company_id);
CREATE INDEX idx_deals_owner ON deals(workspace_id, owner_id);
```

---

### 3.5 Tasks

#### `tasks`
```sql
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TABLE tasks (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    title          VARCHAR(500) NOT NULL,
    description    TEXT,
    status         task_status NOT NULL DEFAULT 'todo',
    priority       task_priority NOT NULL DEFAULT 'medium',
    due_date       TIMESTAMP,
    completed_at   TIMESTAMP,
    assignee_id    UUID REFERENCES users(id),
    contact_id     UUID REFERENCES contacts(id),
    company_id     UUID REFERENCES companies(id),
    deal_id        UUID REFERENCES deals(id),
    created_by     UUID NOT NULL REFERENCES users(id),
    deleted_at     TIMESTAMP,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_workspace ON tasks(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_assignee ON tasks(workspace_id, assignee_id, status);
CREATE INDEX idx_tasks_due ON tasks(workspace_id, due_date) WHERE status != 'done';
CREATE INDEX idx_tasks_deal ON tasks(deal_id);
```

---

### 3.6 Tickets

#### `tickets`
```sql
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'waiting', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TABLE tickets (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    subject             VARCHAR(500) NOT NULL,
    description         TEXT,
    status              ticket_status NOT NULL DEFAULT 'open',
    priority            ticket_priority NOT NULL DEFAULT 'medium',
    contact_id          UUID REFERENCES contacts(id),
    company_id          UUID REFERENCES companies(id),
    assignee_id         UUID REFERENCES users(id),
    first_response_at   TIMESTAMP,
    resolved_at         TIMESTAMP,
    closed_at           TIMESTAMP,
    tags                TEXT[] DEFAULT '{}',
    custom_fields       JSONB NOT NULL DEFAULT '{}',
    deleted_at          TIMESTAMP,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tickets_workspace ON tickets(workspace_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tickets_status ON tickets(workspace_id, status);
CREATE INDEX idx_tickets_assignee ON tickets(workspace_id, assignee_id);
CREATE INDEX idx_tickets_contact ON tickets(contact_id);
```

#### `ticket_comments`
```sql
CREATE TABLE ticket_comments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id   UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    author_id   UUID NOT NULL REFERENCES users(id),
    body        TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_comments ON ticket_comments(ticket_id, created_at);
```

---

### 3.7 Activities

#### `activities`
```sql
CREATE TYPE activity_type AS ENUM ('note', 'call', 'email', 'meeting', 'task', 'system');

CREATE TABLE activities (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    type          activity_type NOT NULL,
    title         VARCHAR(500),
    body          TEXT,
    metadata      JSONB NOT NULL DEFAULT '{}',
    contact_id    UUID REFERENCES contacts(id),
    company_id    UUID REFERENCES companies(id),
    deal_id       UUID REFERENCES deals(id),
    ticket_id     UUID REFERENCES tickets(id),
    created_by    UUID NOT NULL REFERENCES users(id),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_contact ON activities(contact_id, created_at DESC);
CREATE INDEX idx_activities_company ON activities(company_id, created_at DESC);
CREATE INDEX idx_activities_deal ON activities(deal_id, created_at DESC);
CREATE INDEX idx_activities_workspace ON activities(workspace_id, created_at DESC);
```

---

### 3.8 Email

#### `email_templates`
```sql
CREATE TABLE email_templates (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    subject      VARCHAR(500) NOT NULL,
    body_html    TEXT NOT NULL,
    body_text    TEXT,
    variables    TEXT[] DEFAULT '{}',
    created_by   UUID NOT NULL REFERENCES users(id),
    created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
```

#### `email_logs`
```sql
CREATE TABLE email_logs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    to_email      VARCHAR(255) NOT NULL,
    subject       VARCHAR(500) NOT NULL,
    template_id   UUID REFERENCES email_templates(id),
    contact_id    UUID REFERENCES contacts(id),
    deal_id       UUID REFERENCES deals(id),
    status        VARCHAR(20) NOT NULL DEFAULT 'queued',
    opened_at     TIMESTAMP,
    clicked_at    TIMESTAMP,
    error_message TEXT,
    sent_at       TIMESTAMP,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_email_logs_contact ON email_logs(contact_id);
CREATE INDEX idx_email_logs_status ON email_logs(workspace_id, status);
```

---

### 3.9 Automations

#### `automations`
```sql
CREATE TABLE automations (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name          VARCHAR(255) NOT NULL,
    description   TEXT,
    is_active     BOOLEAN NOT NULL DEFAULT true,
    trigger_type  VARCHAR(100) NOT NULL,
    trigger_config JSONB NOT NULL DEFAULT '{}',
    conditions     JSONB NOT NULL DEFAULT '[]',
    actions        JSONB NOT NULL DEFAULT '[]',
    execution_count INTEGER NOT NULL DEFAULT 0,
    last_executed_at TIMESTAMP,
    created_by     UUID NOT NULL REFERENCES users(id),
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_automations_workspace ON automations(workspace_id, is_active);
CREATE INDEX idx_automations_trigger ON automations(trigger_type) WHERE is_active = true;
```

**trigger_config example**:
```json
{
  "entity": "deal",
  "event": "stage_changed",
  "from_stage": null,
  "to_stage": "stage_uuid_won"
}
```

**conditions example**:
```json
[
  { "field": "deal.value", "operator": "greater_than", "value": 10000 },
  { "field": "deal.currency", "operator": "equals", "value": "EUR" }
]
```

**actions example**:
```json
[
  { "type": "send_email", "config": { "template_id": "uuid", "to": "{{contact.email}}" } },
  { "type": "create_task", "config": { "title": "Onboarding: {{deal.title}}", "assignee": "owner" } },
  { "type": "send_webhook", "config": { "url": "https://...", "method": "POST" } }
]
```

#### `automation_logs`
```sql
CREATE TABLE automation_logs (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    automation_id  UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
    trigger_event  JSONB NOT NULL,
    status         VARCHAR(20) NOT NULL,
    actions_result JSONB NOT NULL DEFAULT '[]',
    error_message  TEXT,
    duration_ms    INTEGER,
    executed_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auto_logs_automation ON automation_logs(automation_id, executed_at DESC);
```

---

### 3.10 Webhooks & API Keys

#### `api_keys`
```sql
CREATE TABLE api_keys (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    key_hash     VARCHAR(255) NOT NULL,
    key_prefix   VARCHAR(10) NOT NULL,
    scopes       TEXT[] NOT NULL DEFAULT '{"read", "write"}',
    last_used_at TIMESTAMP,
    expires_at   TIMESTAMP,
    created_by   UUID NOT NULL REFERENCES users(id),
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_workspace ON api_keys(workspace_id);
```

#### `webhooks`
```sql
CREATE TABLE webhooks (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    url          TEXT NOT NULL,
    events       TEXT[] NOT NULL,
    secret       VARCHAR(255) NOT NULL,
    is_active    BOOLEAN NOT NULL DEFAULT true,
    last_triggered_at TIMESTAMP,
    failure_count     INTEGER NOT NULL DEFAULT 0,
    created_by   UUID NOT NULL REFERENCES users(id),
    created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
```

#### `webhook_deliveries`
```sql
CREATE TABLE webhook_deliveries (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    webhook_id   UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
    event        VARCHAR(100) NOT NULL,
    payload      JSONB NOT NULL,
    response_status INTEGER,
    response_body   TEXT,
    duration_ms     INTEGER,
    attempt         INTEGER NOT NULL DEFAULT 1,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending',
    delivered_at    TIMESTAMP,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhook_del_webhook ON webhook_deliveries(webhook_id, created_at DESC);
```

---

### 3.11 Notifications & Audit

#### `notifications`
```sql
CREATE TABLE notifications (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type         VARCHAR(100) NOT NULL,
    title        VARCHAR(500) NOT NULL,
    body         TEXT,
    link         TEXT,
    is_read      BOOLEAN NOT NULL DEFAULT false,
    read_at      TIMESTAMP,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id      UUID REFERENCES users(id),
    action       VARCHAR(100) NOT NULL,
    entity_type  VARCHAR(50) NOT NULL,
    entity_id    UUID,
    old_values   JSONB,
    new_values   JSONB,
    ip_address   INET,
    user_agent   TEXT,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_workspace ON audit_logs(workspace_id, created_at DESC);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
```

---

### 3.12 Custom Fields Definition

#### `custom_field_definitions`
```sql
CREATE TYPE field_type AS ENUM ('text', 'number', 'date', 'select', 'multi_select', 'boolean', 'url', 'email', 'phone');

CREATE TABLE custom_field_definitions (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    entity_type  VARCHAR(50) NOT NULL,
    name         VARCHAR(255) NOT NULL,
    field_key    VARCHAR(100) NOT NULL,
    field_type   field_type NOT NULL,
    is_required  BOOLEAN NOT NULL DEFAULT false,
    options      JSONB,
    position     INTEGER NOT NULL DEFAULT 0,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW(),

    UNIQUE(workspace_id, entity_type, field_key)
);
```

---

## 4. Indexing Strategy

| Category | Index Type | Purpose |
|----------|-----------|---------|
| Primary lookups | B-tree on `id` | Fast PK lookups |
| Workspace isolation | B-tree on `workspace_id` | Multi-tenant filtering |
| Full-text search | GIN on `tsvector` | Contact/company search |
| JSONB queries | GIN on `custom_fields` | Custom field filtering |
| Array columns | GIN on `tags` | Tag-based filtering |
| Partial indexes | WHERE `deleted_at IS NULL` | Skip soft-deleted rows |
| Composite indexes | `(workspace_id, status)` | Common filter combos |

---

## 5. Migration Strategy

- Drizzle Kit generates SQL migrations from schema changes
- Migrations stored in `src/db/migrations/`
- Applied automatically on app start (in development)
- Applied via `pnpm db:migrate` in production (before deployment)
- Rollback scripts generated alongside forward migrations
- Zero-downtime migrations preferred (additive changes first, backfill, then remove old columns)
