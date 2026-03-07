import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createActivitySchema,
  activityListQuerySchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createActivityRepository } from "./activity.repository";
import { createActivityService } from "./activity.service";
import { createDb } from "@konnekt/db";

const activityResponseSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["note", "call", "email", "meeting", "task", "system"]),
  title: z.string().nullable(),
  body: z.string().nullable(),
  metadata: z.record(z.unknown()),
  contactId: z.string().uuid().nullable(),
  companyId: z.string().uuid().nullable(),
  dealId: z.string().uuid().nullable(),
  ticketId: z.string().uuid().nullable(),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Activities"],
  summary: "List activities",
  request: { query: activityListQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(activityResponseSchema),
            nextCursor: z.string().nullable(),
            hasMore: z.boolean(),
          }),
        },
      },
      description: "Paginated list of activities",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Activities"],
  summary: "Get an activity",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: activityResponseSchema }),
        },
      },
      description: "Activity details",
    },
  },
});

const createActivityRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Activities"],
  summary: "Create an activity",
  request: {
    body: {
      content: {
        "application/json": { schema: createActivitySchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: activityResponseSchema }),
        },
      },
      description: "Activity created",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Activities"],
  summary: "Delete an activity",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
          }),
        },
      },
      description: "Activity deleted",
    },
  },
});

interface ActivityRow {
  id: string;
  type: "note" | "call" | "email" | "meeting" | "task" | "system";
  title: string | null;
  body: string | null;
  metadata: Record<string, unknown>;
  contactId: string | null;
  companyId: string | null;
  dealId: string | null;
  ticketId: string | null;
  createdBy: string;
  createdAt: Date;
}

function serializeActivity(row: ActivityRow) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.body,
    metadata: row.metadata,
    contactId: row.contactId,
    companyId: row.companyId,
    dealId: row.dealId,
    ticketId: row.ticketId,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createActivityRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createActivityRepository(db);
  const service = createActivityService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);

    return c.json(
      {
        data: (result.data as ActivityRow[]).map(serializeActivity),
        nextCursor: result.nextCursor,
        hasMore: result.hasMore,
      },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const activity = await service.getById(ctx, id);

    return c.json({ data: serializeActivity(activity as ActivityRow) }, 200);
  });

  router.openapi(createActivityRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const activity = await service.create(ctx, body);

    return c.json({ data: serializeActivity(activity as ActivityRow) }, 201);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    return c.json({ message: "Activity deleted" }, 200);
  });

  return router;
}
