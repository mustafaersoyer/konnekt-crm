import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createAutomationSchema,
  updateAutomationSchema,
  evaluateAutomationSchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createAutomationRepository } from "./automation.repository";
import { createAutomationService } from "./automation.service";
import { createDb } from "@konnekt/db";

const automationResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  triggerType: z.string(),
  triggerConfig: z.record(z.unknown()),
  conditions: z.array(z.unknown()),
  actions: z.array(z.unknown()),
  executionCount: z.number(),
  lastExecutedAt: z.string().nullable(),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const toggleBodySchema = z.object({
  isActive: z.boolean(),
});

const logsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Automations"],
  summary: "List automations",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(automationResponseSchema),
          }),
        },
      },
      description: "List of automations",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Automations"],
  summary: "Get an automation",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: automationResponseSchema }),
        },
      },
      description: "Automation details",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Automations"],
  summary: "Create an automation",
  request: {
    body: {
      content: {
        "application/json": { schema: createAutomationSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: automationResponseSchema }),
        },
      },
      description: "Automation created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Automations"],
  summary: "Update an automation",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateAutomationSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: automationResponseSchema }),
        },
      },
      description: "Automation updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Automations"],
  summary: "Delete an automation",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "Automation deleted",
    },
  },
});

const toggleRoute = createRoute({
  method: "post",
  path: "/{id}/toggle",
  tags: ["Automations"],
  summary: "Toggle automation active state",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: toggleBodySchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: automationResponseSchema }),
        },
      },
      description: "Automation toggled",
    },
  },
});

const logItemSchema = z.object({
  id: z.string().uuid(),
  automationId: z.string().uuid(),
  triggerEvent: z.record(z.string(), z.unknown()),
  status: z.string(),
  actionsResult: z.array(z.unknown()),
  errorMessage: z.string().nullable(),
  durationMs: z.number().nullable(),
  executedAt: z.string(),
});

const logsRoute = createRoute({
  method: "get",
  path: "/{id}/logs",
  tags: ["Automations"],
  summary: "Get automation execution logs",
  request: {
    params: idParamSchema,
    query: logsQuerySchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(logItemSchema),
          }),
        },
      },
      description: "Execution logs",
    },
  },
});

const evaluateRoute = createRoute({
  method: "post",
  path: "/evaluate",
  tags: ["Automations"],
  summary: "Manually trigger evaluation (for testing)",
  request: {
    body: {
      content: {
        "application/json": { schema: evaluateAutomationSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            results: z.array(
              z.object({
                automationId: z.string().uuid(),
                automationName: z.string(),
                matched: z.boolean(),
                actionsExecuted: z.array(z.unknown()),
                error: z.string().optional(),
              }),
            ),
          }),
        },
      },
      description: "Evaluation results",
    },
  },
});

interface AutomationRow {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  triggerType: string;
  triggerConfig: Record<string, unknown>;
  conditions: unknown[];
  actions: unknown[];
  executionCount: number;
  lastExecutedAt: Date | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

function serializeAutomation(row: AutomationRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isActive: row.isActive,
    triggerType: row.triggerType,
    triggerConfig: row.triggerConfig,
    conditions: row.conditions,
    actions: row.actions,
    executionCount: row.executionCount,
    lastExecutedAt: row.lastExecutedAt?.toISOString() ?? null,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createAutomationRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createAutomationRepository(db);
  const service = createAutomationService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(evaluateRoute, async (c) => {
    const { trigger, payload } = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const results = await service.evaluate(ctx, trigger, payload);
    return c.json({ results }, 200);
  });

  router.openapi(listRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const rows = await service.list(ctx);
    return c.json(
      { data: (rows as AutomationRow[]).map(serializeAutomation) },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const automation = await service.getById(ctx, id);
    return c.json({ data: serializeAutomation(automation as AutomationRow) }, 200);
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const automation = await service.create(ctx, body);
    return c.json({ data: serializeAutomation(automation as AutomationRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const automation = await service.update(ctx, id, body);
    return c.json({ data: serializeAutomation(automation as AutomationRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);
    return c.json({ message: "Automation deleted" }, 200);
  });

  router.openapi(toggleRoute, async (c) => {
    const { id } = c.req.valid("param");
    const { isActive } = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const automation = await service.toggle(ctx, id, isActive);
    return c.json({ data: serializeAutomation(automation as AutomationRow) }, 200);
  });

  router.openapi(logsRoute, async (c) => {
    const { id } = c.req.valid("param");
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const logs = await service.getLogs(ctx, id, query.limit);
    return c.json(
      {
        data: logs.map((log) => ({
          id: log.id,
          automationId: log.automationId,
          triggerEvent: log.triggerEvent as Record<string, unknown>,
          status: log.status,
          actionsResult: Array.isArray(log.actionsResult)
            ? log.actionsResult
            : [],
          errorMessage: log.errorMessage,
          durationMs: log.durationMs,
          executedAt: log.executedAt.toISOString(),
        })),
      },
      200,
    );
  });

  return router;
}
