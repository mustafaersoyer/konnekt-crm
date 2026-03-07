import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createTicketSchema,
  updateTicketSchema,
  ticketListQuerySchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createTicketRepository } from "./ticket.repository";
import { createTicketService } from "./ticket.service";
import { createDb } from "@konnekt/db";
import { writeAuditLog, extractRequestMeta } from "../../lib/audit";

const ticketResponseSchema = z.object({
  id: z.string().uuid(),
  subject: z.string(),
  description: z.string().nullable(),
  status: z.enum(["open", "in_progress", "waiting", "resolved", "closed"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  contactId: z.string().uuid().nullable(),
  companyId: z.string().uuid().nullable(),
  assigneeId: z.string().uuid().nullable(),
  tags: z.array(z.string()).nullable(),
  customFields: z.record(z.unknown()),
  resolvedAt: z.string().nullable(),
  closedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const commentResponseSchema = z.object({
  id: z.string().uuid(),
  ticketId: z.string().uuid(),
  authorId: z.string().uuid(),
  body: z.string(),
  isInternal: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const addCommentBodySchema = z.object({
  body: z.string().min(1).max(10000),
  isInternal: z.boolean().optional().default(false),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Tickets"],
  summary: "List tickets",
  request: { query: ticketListQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(ticketResponseSchema),
            pagination: z.object({
              page: z.number(),
              pageSize: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
      description: "Paginated list of tickets",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Tickets"],
  summary: "Get a ticket",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: ticketResponseSchema }),
        },
      },
      description: "Ticket details",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Tickets"],
  summary: "Create a ticket",
  request: {
    body: {
      content: {
        "application/json": { schema: createTicketSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: ticketResponseSchema }),
        },
      },
      description: "Ticket created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Tickets"],
  summary: "Update a ticket",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateTicketSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: ticketResponseSchema }),
        },
      },
      description: "Ticket updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Tickets"],
  summary: "Delete a ticket",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ message: z.string() }),
        },
      },
      description: "Ticket deleted",
    },
  },
});

const resolveRoute = createRoute({
  method: "post",
  path: "/{id}/resolve",
  tags: ["Tickets"],
  summary: "Resolve a ticket",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: ticketResponseSchema }),
        },
      },
      description: "Ticket resolved",
    },
  },
});

const closeRoute = createRoute({
  method: "post",
  path: "/{id}/close",
  tags: ["Tickets"],
  summary: "Close a ticket",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: ticketResponseSchema }),
        },
      },
      description: "Ticket closed",
    },
  },
});

const addCommentRoute = createRoute({
  method: "post",
  path: "/{id}/comments",
  tags: ["Tickets"],
  summary: "Add a comment to a ticket",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: addCommentBodySchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: commentResponseSchema }),
        },
      },
      description: "Comment added",
    },
  },
});

const listCommentsRoute = createRoute({
  method: "get",
  path: "/{id}/comments",
  tags: ["Tickets"],
  summary: "List comments for a ticket",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: z.array(commentResponseSchema) }),
        },
      },
      description: "Ticket comments",
    },
  },
});

interface TicketRow {
  id: string;
  workspaceId: string;
  subject: string;
  description: string | null;
  status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  contactId: string | null;
  companyId: string | null;
  assigneeId: string | null;
  tags: string[] | null;
  customFields: Record<string, unknown>;
  resolvedAt: Date | null;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CommentRow {
  id: string;
  ticketId: string;
  authorId: string;
  body: string;
  isInternal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function serializeTicket(row: TicketRow) {
  return {
    id: row.id,
    subject: row.subject,
    description: row.description,
    status: row.status,
    priority: row.priority,
    contactId: row.contactId,
    companyId: row.companyId,
    assigneeId: row.assigneeId,
    tags: row.tags,
    customFields: row.customFields as Record<string, unknown>,
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
    closedAt: row.closedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeComment(row: CommentRow) {
  return {
    id: row.id,
    ticketId: row.ticketId,
    authorId: row.authorId,
    body: row.body,
    isInternal: row.isInternal,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function createTicketRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createTicketRepository(db);
  const service = createTicketService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);

    return c.json(
      {
        data: (result.data as TicketRow[]).map(serializeTicket),
        pagination: result.pagination,
      },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const ticket = await service.getById(ctx, id);

    return c.json({ data: serializeTicket(ticket as TicketRow) }, 200);
  });

  router.openapi(createRouteDef, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const ticket = await service.create(ctx, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "created",
      entityType: "ticket",
      entityId: ticket.id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeTicket(ticket as TicketRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const ticket = await service.update(ctx, id, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "updated",
      entityType: "ticket",
      entityId: id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeTicket(ticket as TicketRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "deleted",
      entityType: "ticket",
      entityId: id,
      ...meta,
    });

    return c.json({ message: "Ticket deleted" }, 200);
  });

  router.openapi(resolveRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const ticket = await service.resolve(ctx, id);

    return c.json({ data: serializeTicket(ticket as TicketRow) }, 200);
  });

  router.openapi(closeRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const ticket = await service.close(ctx, id);

    return c.json({ data: serializeTicket(ticket as TicketRow) }, 200);
  });

  router.openapi(addCommentRoute, async (c) => {
    const { id } = c.req.valid("param");
    const { body, isInternal } = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const comment = await service.addComment(ctx, id, body, isInternal);

    return c.json({ data: serializeComment(comment as CommentRow) }, 201);
  });

  router.openapi(listCommentsRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const comments = await service.getComments(ctx, id);

    return c.json(
      {
        data: (comments as CommentRow[]).map(serializeComment),
      },
      200,
    );
  });

  return router;
}
