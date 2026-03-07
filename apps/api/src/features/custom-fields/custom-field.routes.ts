import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createCustomFieldSchema,
  updateCustomFieldSchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createCustomFieldRepository } from "./custom-field.repository";
import { createCustomFieldService } from "./custom-field.service";
import { createDb } from "@konnekt/db";

const customFieldResponseSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  entityType: z.string(),
  name: z.string(),
  fieldKey: z.string(),
  fieldType: z.string(),
  isRequired: z.boolean(),
  options: z.array(z.string()).nullable(),
  position: z.number(),
  createdAt: z.string(),
});

const listQuerySchema = z.object({
  entityType: z.enum(["contact", "company", "deal", "ticket"]).optional(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Custom Fields"],
  summary: "List custom fields",
  request: { query: listQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(customFieldResponseSchema),
          }),
        },
      },
      description: "List of custom field definitions",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Custom Fields"],
  summary: "Create custom field",
  request: {
    body: {
      content: {
        "application/json": { schema: createCustomFieldSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: customFieldResponseSchema }),
        },
      },
      description: "Custom field created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Custom Fields"],
  summary: "Update custom field",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateCustomFieldSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: customFieldResponseSchema }),
        },
      },
      description: "Custom field updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Custom Fields"],
  summary: "Delete custom field",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "Custom field deleted",
    },
  },
});

interface CustomFieldRow {
  id: string;
  workspaceId: string;
  entityType: string;
  name: string;
  fieldKey: string;
  fieldType: string;
  isRequired: boolean;
  options: string[] | null;
  position: number;
  createdAt: Date;
}

function serializeCustomField(row: CustomFieldRow) {
  return {
    id: row.id,
    workspaceId: row.workspaceId,
    entityType: row.entityType,
    name: row.name,
    fieldKey: row.fieldKey,
    fieldType: row.fieldType,
    isRequired: row.isRequired,
    options: row.options,
    position: row.position,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createCustomFieldRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createCustomFieldRepository(db);
  const service = createCustomFieldService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const data = await service.list(ctx, query.entityType);

    return c.json(
      { data: (data as CustomFieldRow[]).map(serializeCustomField) },
      200,
    );
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const field = await service.create(ctx, body);

    return c.json(
      { data: serializeCustomField(field as CustomFieldRow) },
      201,
    );
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const field = await service.update(ctx, id, body);

    return c.json({ data: serializeCustomField(field as CustomFieldRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    return c.json({ message: "Custom field deleted" }, 200);
  });

  return router;
}
