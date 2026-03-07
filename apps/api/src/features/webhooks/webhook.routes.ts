import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createWebhookSchema,
  updateWebhookSchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createWebhookRepository } from "./webhook.repository";
import { createWebhookService } from "./webhook.service";
import { createDb } from "@konnekt/db";

const webhookResponseSchema = z.object({
  id: z.string().uuid(),
  url: z.string(),
  events: z.array(z.string()),
  isActive: z.boolean(),
  lastTriggeredAt: z.string().nullable(),
  failureCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const deliveryResponseSchema = z.object({
  id: z.string().uuid(),
  webhookId: z.string().uuid(),
  event: z.string(),
  responseStatus: z.number().nullable(),
  status: z.string(),
  attempt: z.number(),
  createdAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Webhooks"],
  summary: "List webhooks",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(webhookResponseSchema),
          }),
        },
      },
      description: "List of webhooks",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Webhooks"],
  summary: "Create webhook",
  request: {
    body: {
      content: {
        "application/json": { schema: createWebhookSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: webhookResponseSchema }),
        },
      },
      description: "Webhook created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Webhooks"],
  summary: "Update webhook",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateWebhookSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: webhookResponseSchema }),
        },
      },
      description: "Webhook updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Webhooks"],
  summary: "Delete webhook",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "Webhook deleted",
    },
  },
});

const listDeliveriesRoute = createRoute({
  method: "get",
  path: "/{id}/deliveries",
  tags: ["Webhooks"],
  summary: "List webhook deliveries",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(deliveryResponseSchema),
          }),
        },
      },
      description: "List of webhook deliveries",
    },
  },
});

interface WebhookRow {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastTriggeredAt: Date | null;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface DeliveryRow {
  id: string;
  webhookId: string;
  event: string;
  responseStatus: number | null;
  status: string;
  attempt: number;
  createdAt: Date;
}

function serializeWebhook(row: WebhookRow) {
  return {
    id: row.id,
    url: row.url,
    events: row.events,
    isActive: row.isActive,
    lastTriggeredAt: row.lastTriggeredAt?.toISOString() ?? null,
    failureCount: row.failureCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeDelivery(row: DeliveryRow) {
  return {
    id: row.id,
    webhookId: row.webhookId,
    event: row.event,
    responseStatus: row.responseStatus,
    status: row.status,
    attempt: row.attempt,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createWebhookRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createWebhookRepository(db);
  const service = createWebhookService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const webhooks = await service.list(ctx);
    return c.json(
      { data: (webhooks as WebhookRow[]).map(serializeWebhook) },
      200,
    );
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const webhook = await service.create(ctx, body);
    return c.json({ data: serializeWebhook(webhook as WebhookRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const webhook = await service.update(ctx, id, body);
    return c.json({ data: serializeWebhook(webhook as WebhookRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);
    return c.json({ message: "Webhook deleted" }, 200);
  });

  router.openapi(listDeliveriesRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const deliveries = await service.listDeliveries(ctx, id);
    return c.json(
      { data: (deliveries as DeliveryRow[]).map(serializeDelivery) },
      200,
    );
  });

  return router;
}
