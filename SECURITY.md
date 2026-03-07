# Security Policy

## Supported Versions

| Version | Supported          |
|---------|-------------------|
| latest  | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability in Konnekt, please report it responsibly.

### How to Report

**Do NOT open a public GitHub issue for security vulnerabilities.**

Instead, please email us at: **security@konnekt.dev**

Include the following in your report:

1. **Description** — A clear description of the vulnerability.
2. **Steps to reproduce** — Detailed steps to reproduce the issue.
3. **Impact** — What an attacker could achieve by exploiting this vulnerability.
4. **Affected components** — Which parts of the system are affected (API, frontend, database, etc.).
5. **Suggested fix** — If you have a suggestion for how to fix it (optional).

### What to Expect

- **Acknowledgment** — We will acknowledge receipt of your report within **48 hours**.
- **Assessment** — We will assess the vulnerability and determine its severity within **5 business days**.
- **Resolution** — We aim to release a fix within **30 days** of confirmation, depending on complexity.
- **Credit** — We will credit you in the release notes (unless you prefer to remain anonymous).

### Scope

The following are in scope:

- Authentication and authorization bypasses
- SQL injection, XSS, CSRF vulnerabilities
- Data exposure between workspaces (multi-tenancy breach)
- API key or session token leakage
- Server-side request forgery (SSRF)
- Remote code execution
- Privilege escalation

The following are out of scope:

- Denial of service (DoS) attacks
- Social engineering
- Issues in third-party dependencies (report these upstream)
- Issues requiring physical access to the server

## Security Best Practices

When contributing to Konnekt, please follow these practices:

- **Never commit secrets** — Use environment variables for all credentials.
- **Validate all input** — Use Zod schemas at every layer.
- **Workspace isolation** — Every database query must be scoped to `workspaceId`.
- **Parameterized queries** — Drizzle ORM handles this, but never concatenate user input into SQL.
- **Hash sensitive data** — API keys are hashed with SHA-256 before storage.
- **Rate limiting** — All endpoints are rate-limited.
- **Audit logging** — All sensitive operations are logged.
