import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createFileRepository } from "./file.repository";
import { createFileService } from "./file.service";

const fileResponseSchema = z.object({
  id: z.string().uuid(),
  url: z.string(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number(),
});

const uploadRoute = createRoute({
  method: "post",
  path: "/upload",
  tags: ["Files"],
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: z.object({
            file: z.any().openapi({ type: "string", format: "binary" }),
          }),
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: fileResponseSchema }),
        },
      },
      description: "File uploaded",
    },
    422: {
      content: {
        "application/json": {
          schema: z.object({
            type: z.string(),
            title: z.string(),
            status: z.number(),
            detail: z.string(),
          }),
        },
      },
      description: "Validation error",
    },
  },
});

const getFileRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Files"],
  request: {
    params: z.object({ id: z.string().uuid() }),
    query: z.object({ filename: z.string() }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ url: z.string() }),
        },
      },
      description: "Presigned download URL",
    },
    404: {
      content: {
        "application/json": {
          schema: z.object({
            type: z.string(),
            title: z.string(),
            status: z.number(),
            detail: z.string(),
          }),
        },
      },
      description: "File not found",
    },
  },
});

const deleteFileRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Files"],
  request: {
    params: z.object({ id: z.string().uuid() }),
    query: z.object({ filename: z.string() }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ success: z.boolean() }),
        },
      },
      description: "File deleted",
    },
    404: {
      content: {
        "application/json": {
          schema: z.object({
            type: z.string(),
            title: z.string(),
            status: z.number(),
            detail: z.string(),
          }),
        },
      },
      description: "File not found",
    },
  },
});

export function createFileRouter(_databaseUrl: string) {
  const repo = createFileRepository();
  const service = createFileService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(uploadRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const body = await c.req.parseBody();
    const file = body.file;

    if (!(file instanceof File)) {
      return c.json(
        {
          type: "validation-error",
          title: "Validation Error",
          status: 422,
          detail: "A file must be provided in the 'file' field",
        },
        422,
      );
    }

    const metadata = await service.upload(ctx.workspaceId, file);
    return c.json({ data: metadata }, 201);
  });

  router.openapi(getFileRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const { id } = c.req.valid("param");
    const { filename } = c.req.valid("query");

    const url = await service.getUrl(ctx.workspaceId, id, filename);
    return c.json({ url }, 200);
  });

  router.openapi(deleteFileRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const { id } = c.req.valid("param");
    const { filename } = c.req.valid("query");

    await service.delete(ctx.workspaceId, id, filename);
    return c.json({ success: true }, 200);
  });

  return router;
}
