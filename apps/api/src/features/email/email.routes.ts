import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createEmailTemplateSchema,
  updateEmailTemplateSchema,
  sendEmailSchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createEmailRepository } from "./email.repository";
import { createEmailService } from "./email.service";
import { createDb } from "@konnekt/db";

const templateResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  subject: z.string(),
  bodyHtml: z.string(),
  bodyText: z.string().nullable(),
  variables: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const listTemplatesRoute = createRoute({
  method: "get",
  path: "/templates",
  tags: ["Email"],
  summary: "List email templates",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(templateResponseSchema),
          }),
        },
      },
      description: "List of email templates",
    },
  },
});

const getTemplateRoute = createRoute({
  method: "get",
  path: "/templates/{id}",
  tags: ["Email"],
  summary: "Get email template",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: templateResponseSchema }),
        },
      },
      description: "Email template details",
    },
  },
});

const createTemplateRoute = createRoute({
  method: "post",
  path: "/templates",
  tags: ["Email"],
  summary: "Create email template",
  request: {
    body: {
      content: {
        "application/json": { schema: createEmailTemplateSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: templateResponseSchema }),
        },
      },
      description: "Email template created",
    },
  },
});

const updateTemplateRoute = createRoute({
  method: "patch",
  path: "/templates/{id}",
  tags: ["Email"],
  summary: "Update email template",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateEmailTemplateSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: templateResponseSchema }),
        },
      },
      description: "Email template updated",
    },
  },
});

const deleteTemplateRoute = createRoute({
  method: "delete",
  path: "/templates/{id}",
  tags: ["Email"],
  summary: "Delete email template",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "Email template deleted",
    },
  },
});

const sendEmailRoute = createRoute({
  method: "post",
  path: "/send",
  tags: ["Email"],
  summary: "Send email",
  request: {
    body: {
      content: {
        "application/json": { schema: sendEmailSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.object({
              id: z.string().uuid(),
              to: z.string(),
              subject: z.string(),
              status: z.string(),
            }),
          }),
        },
      },
      description: "Email queued for sending",
    },
  },
});

interface TemplateRow {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string | null;
  variables: string[];
  createdAt: Date;
  updatedAt: Date;
}

function serializeTemplate(row: TemplateRow) {
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    bodyHtml: row.bodyHtml,
    bodyText: row.bodyText,
    variables: row.variables,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createEmailRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createEmailRepository(db);
  const service = createEmailService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listTemplatesRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const templates = await service.listTemplates(ctx);
    return c.json(
      { data: (templates as TemplateRow[]).map(serializeTemplate) },
      200,
    );
  });

  router.openapi(getTemplateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const template = await service.getTemplateById(ctx, id);
    return c.json({ data: serializeTemplate(template as TemplateRow) }, 200);
  });

  router.openapi(createTemplateRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const template = await service.createTemplate(ctx, body);
    return c.json({ data: serializeTemplate(template as TemplateRow) }, 201);
  });

  router.openapi(updateTemplateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const template = await service.updateTemplate(ctx, id, body);
    return c.json({ data: serializeTemplate(template as TemplateRow) }, 200);
  });

  router.openapi(deleteTemplateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.deleteTemplate(ctx, id);
    return c.json({ message: "Email template deleted" }, 200);
  });

  router.openapi(sendEmailRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const result = await service.send(ctx, body);
    return c.json({ data: result }, 200);
  });

  return router;
}
