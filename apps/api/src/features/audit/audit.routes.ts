import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { desc, eq } from "drizzle-orm";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createDb } from "@konnekt/db";
import { auditLogs } from "@konnekt/db";

const auditLogSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().uuid().nullable(),
  oldValues: z.record(z.unknown()).nullable(),
  newValues: z.record(z.unknown()).nullable(),
  createdAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Audit"],
  summary: "List audit logs for workspace",
  request: {
    query: z.object({
      limit: z.coerce.number().min(1).max(100).default(50),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(auditLogSchema),
            nextCursor: z.string().uuid().nullable(),
            hasMore: z.boolean(),
          }),
        },
      },
      description: "List of audit logs",
    },
  },
});

function createAuditRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const { limit } = c.req.valid("query");
    const ctx = getWorkspaceContext(c);

    const rows = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.workspaceId, ctx.workspaceId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);

    return c.json({
      data: rows.map((r) => ({
        id: r.id,
        workspaceId: r.workspaceId,
        userId: r.userId,
        action: r.action,
        entityType: r.entityType,
        entityId: r.entityId,
        oldValues: r.oldValues as Record<string, unknown> | null,
        newValues: r.newValues as Record<string, unknown> | null,
        createdAt: r.createdAt.toISOString(),
      })),
      nextCursor: null,
      hasMore: false,
    });
  });

  return router;
}

export { createAuditRouter };
