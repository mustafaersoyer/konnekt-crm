import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createDealSchema,
  updateDealSchema,
  moveDealSchema,
  dealListQuerySchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import {
  workspaceContext,
  getWorkspaceContext,
} from "../../middleware/workspace-context";
import { createDealRepository } from "./deal.repository";
import { createDealService } from "./deal.service";
import { createDb } from "@konnekt/db";
import { writeAuditLog, extractRequestMeta } from "../../lib/audit";

const dealResponseSchema = z.object({
  id: z.string().uuid(),
  pipelineId: z.string().uuid(),
  stageId: z.string().uuid(),
  title: z.string(),
  value: z.number().nullable(),
  currency: z.string(),
  expectedClose: z.string().nullable(),
  probability: z.number().nullable(),
  position: z.number(),
  contactId: z.string().uuid().nullable(),
  companyId: z.string().uuid().nullable(),
  ownerId: z.string().uuid().nullable(),
  wonAt: z.string().nullable(),
  lostAt: z.string().nullable(),
  lostReason: z.string().nullable(),
  customFields: z.record(z.unknown()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const pipelineStageSchema = z.object({
  id: z.string().uuid(),
  pipelineId: z.string().uuid(),
  name: z.string(),
  color: z.string(),
  probability: z.number(),
  position: z.number(),
  isWon: z.boolean(),
  isLost: z.boolean(),
  createdAt: z.string(),
});

const pipelineResponseSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  name: z.string(),
  isDefault: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  stages: z.array(pipelineStageSchema),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Deals"],
  summary: "List deals",
  request: { query: dealListQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(dealResponseSchema),
            pagination: z.object({
              page: z.number(),
              pageSize: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
      description: "Paginated list of deals",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Deals"],
  summary: "Get a deal",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal details",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Deals"],
  summary: "Create a deal",
  request: {
    body: {
      content: {
        "application/json": { schema: createDealSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Deals"],
  summary: "Update a deal",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateDealSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Deals"],
  summary: "Delete a deal",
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
      description: "Deal deleted",
    },
  },
});

const moveRoute = createRoute({
  method: "post",
  path: "/{id}/move",
  tags: ["Deals"],
  summary: "Move deal to stage",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: moveDealSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal moved",
    },
  },
});

const wonRoute = createRoute({
  method: "post",
  path: "/{id}/won",
  tags: ["Deals"],
  summary: "Mark deal as won",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal marked as won",
    },
  },
});

const lostRoute = createRoute({
  method: "post",
  path: "/{id}/lost",
  tags: ["Deals"],
  summary: "Mark deal as lost",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": {
          schema: z.object({
            reason: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: dealResponseSchema }),
        },
      },
      description: "Deal marked as lost",
    },
  },
});

const listPipelinesRoute = createRoute({
  method: "get",
  path: "/pipelines",
  tags: ["Deals"],
  summary: "List pipelines with stages",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(pipelineResponseSchema),
          }),
        },
      },
      description: "List of pipelines with stages",
    },
  },
});

const getPipelineRoute = createRoute({
  method: "get",
  path: "/pipelines/{id}",
  tags: ["Deals"],
  summary: "Get pipeline with stages",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: pipelineResponseSchema }),
        },
      },
      description: "Pipeline details with stages",
    },
  },
});

const createPipelineSchema = z.object({
  name: z.string().min(1).max(255),
});

const createPipelineRoute = createRoute({
  method: "post",
  path: "/pipelines",
  tags: ["Deals"],
  summary: "Create pipeline with default stages",
  request: {
    body: {
      content: {
        "application/json": { schema: createPipelineSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: pipelineResponseSchema }),
        },
      },
      description: "Pipeline created with default stages",
    },
  },
});

interface DealRow {
  id: string;
  workspaceId: string;
  pipelineId: string;
  stageId: string;
  title: string;
  value: string | null;
  currency: string;
  expectedClose: Date | string | null;
  probability: number | null;
  position: number;
  contactId: string | null;
  companyId: string | null;
  ownerId: string | null;
  wonAt: Date | null;
  lostAt: Date | null;
  lostReason: string | null;
  customFields: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

function serializeDeal(row: DealRow) {
  return {
    id: row.id,
    pipelineId: row.pipelineId,
    stageId: row.stageId,
    title: row.title,
    value: row.value != null ? Number(row.value) : null,
    currency: row.currency,
    expectedClose:
      row.expectedClose != null
        ? typeof row.expectedClose === "string"
          ? row.expectedClose
          : row.expectedClose.toISOString().slice(0, 10)
        : null,
    probability: row.probability,
    position: row.position,
    contactId: row.contactId,
    companyId: row.companyId,
    ownerId: row.ownerId,
    wonAt: row.wonAt?.toISOString() ?? null,
    lostAt: row.lostAt?.toISOString() ?? null,
    lostReason: row.lostReason,
    customFields: row.customFields as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializePipeline(pipeline: {
  id: string;
  workspaceId: string;
  name: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  stages: Array<{
    id: string;
    pipelineId: string;
    name: string;
    color: string;
    probability: number;
    position: number;
    isWon: boolean;
    isLost: boolean;
    createdAt: Date;
  }>;
}) {
  return {
    id: pipeline.id,
    workspaceId: pipeline.workspaceId,
    name: pipeline.name,
    isDefault: pipeline.isDefault,
    createdAt: pipeline.createdAt.toISOString(),
    updatedAt: pipeline.updatedAt.toISOString(),
    stages: pipeline.stages.map((s) => ({
      id: s.id,
      pipelineId: s.pipelineId,
      name: s.name,
      color: s.color,
      probability: s.probability,
      position: s.position,
      isWon: s.isWon,
      isLost: s.isLost,
      createdAt: s.createdAt.toISOString(),
    })),
  };
}

function createDealRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createDealRepository(db);
  const service = createDealService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);

    return c.json(
      {
        data: (result.data as DealRow[]).map(serializeDeal),
        pagination: result.pagination,
      },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const deal = await service.getById(ctx, id);

    return c.json({ data: serializeDeal(deal as DealRow) }, 200);
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const deal = await service.create(ctx, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "created",
      entityType: "deal",
      entityId: deal.id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeDeal(deal as DealRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const deal = await service.update(ctx, id, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "updated",
      entityType: "deal",
      entityId: id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeDeal(deal as DealRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "deleted",
      entityType: "deal",
      entityId: id,
      ...meta,
    });

    return c.json({ message: "Deal deleted" }, 200);
  });

  router.openapi(moveRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const deal = await service.move(ctx, id, body);

    return c.json({ data: serializeDeal(deal as DealRow) }, 200);
  });

  router.openapi(wonRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const deal = await service.markWon(ctx, id);

    return c.json({ data: serializeDeal(deal as DealRow) }, 200);
  });

  router.openapi(lostRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const deal = await service.markLost(ctx, id, body?.reason);

    return c.json({ data: serializeDeal(deal as DealRow) }, 200);
  });

  router.openapi(listPipelinesRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const pipelines = await service.listPipelines(ctx);

    return c.json(
      {
        data: pipelines.map((p) => serializePipeline(p)),
      },
      200,
    );
  });

  router.openapi(getPipelineRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const pipeline = await service.getPipeline(ctx, id);

    return c.json({ data: serializePipeline(pipeline) }, 200);
  });

  router.openapi(createPipelineRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const pipeline = await service.createPipelineWithDefaultStages(
      ctx,
      body.name,
    );

    return c.json({ data: serializePipeline(pipeline) }, 201);
  });

  return router;
}

export { createDealRouter };
