import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createTaskSchema,
  updateTaskSchema,
  taskListQuerySchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createTaskRepository } from "./task.repository";
import { createTaskService } from "./task.service";
import { createDb } from "@konnekt/db";
import { writeAuditLog, extractRequestMeta } from "../../lib/audit";

const taskResponseSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  status: z.enum(["todo", "in_progress", "done", "cancelled"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.string().nullable(),
  completedAt: z.string().nullable(),
  assigneeId: z.string().uuid().nullable(),
  contactId: z.string().uuid().nullable(),
  dealId: z.string().uuid().nullable(),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Tasks"],
  summary: "List tasks",
  request: { query: taskListQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(taskResponseSchema),
            pagination: z.object({
              page: z.number(),
              pageSize: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
      description: "Paginated list of tasks",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Tasks"],
  summary: "Get a task",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: taskResponseSchema }),
        },
      },
      description: "Task details",
    },
  },
});

const createTaskRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Tasks"],
  summary: "Create a task",
  request: {
    body: {
      content: {
        "application/json": { schema: createTaskSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: taskResponseSchema }),
        },
      },
      description: "Task created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Tasks"],
  summary: "Update a task",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateTaskSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: taskResponseSchema }),
        },
      },
      description: "Task updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Tasks"],
  summary: "Delete a task",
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
      description: "Task deleted",
    },
  },
});

const completeRoute = createRoute({
  method: "post",
  path: "/{id}/complete",
  tags: ["Tasks"],
  summary: "Mark task as done",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: taskResponseSchema }),
        },
      },
      description: "Task completed",
    },
  },
});

interface TaskRow {
  id: string;
  workspaceId: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate: Date | null;
  completedAt: Date | null;
  assigneeId: string | null;
  contactId: string | null;
  dealId: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

function serializeTask(row: TaskRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.dueDate?.toISOString() ?? null,
    completedAt: row.completedAt?.toISOString() ?? null,
    assigneeId: row.assigneeId,
    contactId: row.contactId,
    dealId: row.dealId,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createTaskRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createTaskRepository(db);
  const service = createTaskService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);

    return c.json(
      {
        data: (result.data as TaskRow[]).map(serializeTask),
        pagination: result.pagination,
      },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const task = await service.getById(ctx, id);

    return c.json({ data: serializeTask(task as TaskRow) }, 200);
  });

  router.openapi(createTaskRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const task = await service.create(ctx, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "created",
      entityType: "task",
      entityId: task.id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeTask(task as TaskRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const task = await service.update(ctx, id, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "updated",
      entityType: "task",
      entityId: id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeTask(task as TaskRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "deleted",
      entityType: "task",
      entityId: id,
      ...meta,
    });

    return c.json({ message: "Task deleted" }, 200);
  });

  router.openapi(completeRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const task = await service.complete(ctx, id);

    return c.json({ data: serializeTask(task as TaskRow) }, 200);
  });

  return router;
}
