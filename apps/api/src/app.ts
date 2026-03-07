import { OpenAPIHono } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { securityHeaders } from "./middleware/security-headers";
import { requestLogger } from "./middleware/request-logger";
import { handleError } from "./middleware/error-handler";
import { rateLimit } from "./middleware/rate-limit";
import { health } from "./features/health/health.routes";
import { createContactRouter } from "./features/contacts/contact.routes";
import { createCompanyRouter } from "./features/companies/company.routes";
import { createDealRouter } from "./features/deals/deal.routes";
import { createTaskRouter } from "./features/tasks/task.routes";
import { createTicketRouter } from "./features/tickets/ticket.routes";
import { createActivityRouter } from "./features/activities/activity.routes";
import { createAnalyticsRouter } from "./features/analytics/analytics.routes";
import { createCustomFieldRouter } from "./features/custom-fields/custom-field.routes";
import { createAutomationRouter } from "./features/automations/automation.routes";
import { createEmailRouter } from "./features/email/email.routes";
import { createWebhookRouter } from "./features/webhooks/webhook.routes";
import { createApiKeyRouter } from "./features/api-keys/api-key.routes";
import { createAuthRouter } from "./features/auth/auth.routes";
import { createWorkspaceRouter } from "./features/workspaces/workspace.routes";
import { createAuditRouter } from "./features/audit/audit.routes";
import { createSearchRouter } from "./features/search/search.routes";
import { createSSERouter } from "./features/sse/sse.routes";
import { createFileRouter } from "./features/files/file.routes";

const databaseUrl = process.env.DATABASE_URL ?? "";

const app = new OpenAPIHono();

app.use("*", securityHeaders);

app.use("*", cors({
  origin: process.env.WEB_URL ?? "http://localhost:3000",
  credentials: true,
}));

app.use("*", requestLogger);

if (process.env.NODE_ENV !== "development") {
  app.use(
    "/api/v1/auth/*",
    rateLimit({
      max: 10,
      windowMs: 15 * 60 * 1000,
      keyPrefix: "auth",
    }),
  );
  app.use(
    "/api/v1/*",
    rateLimit({
      max: 100,
      windowMs: 15 * 60 * 1000,
      keyPrefix: "api",
    }),
  );
}

app.route("/api", health);
app.route("/api/v1/auth", createAuthRouter(databaseUrl));
app.route("/api/v1/workspaces", createWorkspaceRouter(databaseUrl));
app.route("/api/v1/contacts", createContactRouter(databaseUrl));
app.route("/api/v1/companies", createCompanyRouter(databaseUrl));
app.route("/api/v1/deals", createDealRouter(databaseUrl));
app.route("/api/v1/tasks", createTaskRouter(databaseUrl));
app.route("/api/v1/tickets", createTicketRouter(databaseUrl));
app.route("/api/v1/activities", createActivityRouter(databaseUrl));
app.route("/api/v1/analytics", createAnalyticsRouter(databaseUrl));
app.route("/api/v1/custom-fields", createCustomFieldRouter(databaseUrl));
app.route("/api/v1/automations", createAutomationRouter(databaseUrl));
app.route("/api/v1/email", createEmailRouter(databaseUrl));
app.route("/api/v1/webhooks", createWebhookRouter(databaseUrl));
app.route("/api/v1/api-keys", createApiKeyRouter(databaseUrl));
app.route("/api/v1/audit-logs", createAuditRouter(databaseUrl));
app.route("/api/v1/search", createSearchRouter(databaseUrl));
app.route("/api/v1/sse", createSSERouter(databaseUrl));
app.route("/api/v1/files", createFileRouter(databaseUrl));

app.doc("/api/openapi.json", {
  openapi: "3.0.0",
  info: {
    title: "Relate CRM API",
    version: "1.0.0",
    description: "RESTful API for Relate CRM",
  },
});

app.get("/api/docs", (c) =>
  c.html(`
<!DOCTYPE html>
<html>
<head>
  <title>Relate API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      url: "/api/openapi.json",
      dom_id: "#swagger-ui",
    });
  </script>
</body>
</html>
`),
);

app.onError(handleError);

app.notFound((c) => {
  return c.json(
    {
      type: "not-found",
      title: "Not Found",
      status: 404,
      detail: `Route ${c.req.method} ${c.req.path} not found`,
    },
    404,
  );
});

export { app };
export type AppType = typeof app;
