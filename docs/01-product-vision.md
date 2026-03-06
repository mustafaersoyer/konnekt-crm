# Relate — Product Vision & Overview

## 1. Executive Summary

Relate is an open-source, self-hosted customer relationship management platform designed as a modern alternative to HubSpot and Salesforce for small-to-medium businesses and startups.

Built with a TypeScript-first stack, Relate provides contact management, deal pipelines, task tracking, a lightweight ticketing system, email integration, automations, and analytics — all within a single, beautifully designed application.

## 2. Problem Statement

Small and medium-sized businesses face a painful choice when it comes to CRM:

| Option | Problem |
|--------|---------|
| **HubSpot** | Free tier is limited; paid plans start at $800/month |
| **Salesforce** | Starts at $25/user/month, quickly escalates; overwhelming complexity |
| **Zoho CRM** | Dated UI, poor developer experience |
| **Pipedrive** | $14/user/month, closed source, limited customization |
| **Open-source options** | SuiteCRM (PHP, outdated), Twenty (early stage), EspoCRM (limited) |

**There is no modern, developer-friendly, TypeScript-based open-source CRM with a great UI.**

## 3. Solution

Relate fills this gap by providing:

- **Modern UI/UX** — Clean, fast, keyboard-driven interface inspired by Linear and Notion
- **All-in-one** — Contacts, deals, tasks, tickets, email, automations, analytics in one app
- **Self-hosted** — Own your data, deploy anywhere with Docker
- **Developer-friendly** — TypeScript, REST API, webhooks, extensible architecture
- **Free & open-source** — MIT licensed, no vendor lock-in

## 4. Target Audience

### Primary
- **Startups & SMBs** (2-50 employees) who need CRM but can't afford HubSpot/Salesforce
- **Freelancers & consultants** managing client relationships
- **Developer-led teams** who prefer self-hosted, open-source tools

### Secondary
- **Agencies** managing multiple client accounts
- **Non-profits** with limited budgets
- **Developers** looking for a CRM API to integrate into their workflows

## 5. Core Value Proposition

> **"The open-source HubSpot alternative. CRM, pipeline, tickets, automations — self-hosted, free, beautiful."**

## 6. Key Differentiators

| Feature | Relate | HubSpot Free | Salesforce | Twenty |
|---------|---------|-------------|------------|--------|
| Open source | ✅ | ❌ | ❌ | ✅ |
| Self-hosted | ✅ | ❌ | ❌ | ✅ |
| Modern UI | ✅ | ✅ | ❌ | ✅ |
| Built-in ticketing | ✅ | ❌ (paid) | ❌ (separate) | ❌ |
| Workflow automations | ✅ | ❌ (paid) | ❌ (paid) | ❌ |
| Email integration | ✅ | ✅ | ✅ | ❌ |
| REST API | ✅ | ✅ | ✅ | ✅ |
| Single Docker deploy | ✅ | N/A | N/A | ✅ |
| TypeScript stack | ✅ | N/A | N/A | ✅ |
| Custom fields | ✅ | ❌ (paid) | ✅ | ✅ |

## 7. Product Modules

```
┌─────────────────────────────────────────────────────┐
│                     Relate                         │
│                                                     │
│  📇 Contacts & Companies    Core contact management │
│  💰 Deals & Pipeline        Visual sales pipeline   │
│  📋 Tasks & Activities      Activity tracking       │
│  🎫 Tickets                 Lightweight helpdesk    │
│  📧 Email                   Templates & tracking    │
│  ⚡ Automations             Rule-based workflows    │
│  📊 Dashboard & Analytics   KPIs and reports        │
│  🔌 API & Integrations      REST API + Webhooks     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## 8. Success Metrics

### Open-Source Traction
- 1,000+ GitHub stars within first 3 months
- 50+ forks
- 10+ external contributors

### Product Usage
- 100+ self-hosted deployments (tracked via opt-in telemetry)
- 500+ registered demo users

### Community
- Active Discord/Slack community with 200+ members
- Regular releases (bi-weekly)

## 9. Competitive Landscape

```
                    Feature-Rich
                        │
         Salesforce  ●  │
                        │  ● HubSpot
                        │
  Closed ────────────────┼──────────────── Open Source
                        │
              Pipedrive ● │  ● Relate (target position)
                        │
           Zoho CRM  ●  │  ● Twenty
                        │
                    Lightweight
```

Relate targets the sweet spot: **feature-rich enough to replace HubSpot's free tier, lightweight enough to self-host, open-source and modern.**

## 10. Naming & Branding

- **Name**: Relate (working title — subject to change)
- **Tagline**: "Open-source CRM for modern teams"
- **License**: MIT
- **Repository**: github.com/[username]/relate
- **Documentation**: docs.relate.dev (planned)
- **Demo**: demo.relate.dev (planned)
