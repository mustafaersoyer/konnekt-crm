import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { createApiKeySchema, idParamSchema } from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createApiKeyRepository } from "./api-key.repository";
import { createApiKeyService } from "./api-key.service";
import { createDb } from "@konnekt/db";

const apiKeyResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  keyMasked: z.string(),
  createdAt: z.string(),
});

const apiKeyCreateResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  key: z.string(),
  keyMasked: z.string(),
  createdAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["API Keys"],
  summary: "List API keys",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(apiKeyResponseSchema),
          }),
        },
      },
      description: "List of API keys (keys are masked)",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["API Keys"],
  summary: "Create API key",
  request: {
    body: {
      content: {
        "application/json": { schema: createApiKeySchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: apiKeyCreateResponseSchema }),
        },
      },
      description: "API key created (full key returned only once)",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["API Keys"],
  summary: "Revoke API key",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "API key revoked",
    },
  },
});

export function createApiKeyRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createApiKeyRepository(db);
  const service = createApiKeyService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const keys = await service.list(ctx);
    return c.json(
      {
        data: keys.map((k) => ({
          id: k.id,
          name: k.name,
          keyMasked: k.keyMasked,
          createdAt: k.createdAt.toISOString(),
        })),
      },
      200,
    );
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const created = await service.create(ctx, body);
    return c.json(
      {
        data: {
          id: created.id,
          name: created.name,
          key: created.key,
          keyMasked: created.keyMasked,
          createdAt: created.createdAt.toISOString(),
        },
      },
      201,
    );
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.revoke(ctx, id);
    return c.json({ message: "API key revoked" }, 200);
  });

  return router;
}
