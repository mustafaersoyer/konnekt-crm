import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createContactSchema,
  updateContactSchema,
  contactListQuerySchema,
  idParamSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createContactRepository } from "./contact.repository";
import { createContactService } from "./contact.service";
import { createDb } from "@konnekt/db";
import { writeAuditLog, extractRequestMeta } from "../../lib/audit";

const contactResponseSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  title: z.string().nullable(),
  source: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  tags: z.array(z.string()).nullable(),
  customFields: z.record(z.unknown()),
  ownerId: z.string().uuid().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Contacts"],
  summary: "List contacts",
  request: { query: contactListQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.array(contactResponseSchema),
            pagination: z.object({
              page: z.number(),
              pageSize: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
      description: "Paginated list of contacts",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Contacts"],
  summary: "Get a contact",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: contactResponseSchema }),
        },
      },
      description: "Contact details",
    },
  },
});

const createContactRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Contacts"],
  summary: "Create a contact",
  request: {
    body: {
      content: {
        "application/json": { schema: createContactSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: contactResponseSchema }),
        },
      },
      description: "Contact created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Contacts"],
  summary: "Update a contact",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateContactSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: contactResponseSchema }),
        },
      },
      description: "Contact updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Contacts"],
  summary: "Delete a contact",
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
      description: "Contact deleted",
    },
  },
});

const batchSchema = z.object({
  action: z.enum(["delete", "update"]),
  ids: z.array(z.string().uuid()).min(1),
  data: z.record(z.unknown()).optional(),
});

const batchRoute = createRoute({
  method: "post",
  path: "/batch",
  tags: ["Contacts"],
  summary: "Batch operations on contacts",
  request: {
    body: {
      content: {
        "application/json": { schema: batchSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ count: z.number() }),
        },
      },
      description: "Batch operation result",
    },
  },
});

interface ContactRow {
  id: string;
  workspaceId: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  title: string | null;
  source: string | null;
  avatarUrl: string | null;
  tags: string[] | null;
  customFields: Record<string, unknown>;
  ownerId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

function serializeContact(row: ContactRow) {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    phone: row.phone,
    title: row.title,
    source: row.source,
    avatarUrl: row.avatarUrl,
    tags: row.tags,
    customFields: row.customFields as Record<string, unknown>,
    ownerId: row.ownerId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function createContactRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createContactRepository(db);
  const service = createContactService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.get("/export/csv", async (c) => {
    const ctx = getWorkspaceContext(c);
    const rows = await service.exportCsv(ctx);

    const headers = ["firstName", "lastName", "email", "phone", "title", "source", "tags"];
    const escape = (v: string | null | undefined) => {
      const s = String(v ?? "");
      return s.includes(",") ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        headers
          .map((h) => {
            const val = r[h as keyof typeof r];
            if (Array.isArray(val)) return escape(val.join("|"));
            return escape(val as string);
          })
          .join(","),
      ),
    ];
    const csv = lines.join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="contacts.csv"',
      },
    });
  });

  router.post("/import/csv", async (c) => {
    const ctx = getWorkspaceContext(c);
    const body = await c.req.parseBody();
    const file = body.file;

    if (!(file instanceof File)) {
      return c.json({ imported: 0, errors: ["No file uploaded"] }, 400);
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) {
      return c.json({ imported: 0, errors: ["CSV must have header row and at least one data row"] }, 400);
    }

    const headerLine = lines[0]!;
    const headers = headerLine.split(",").map((h) => h.trim().toLowerCase());
    const rows: Array<Record<string, string>> = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i]!.split(",");
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = (values[idx] ?? "").trim();
      });
      rows.push(row);
    }

    const normalized = rows.map((r) => ({
      firstName: r.firstname ?? r.firstName ?? "",
      lastName: r.lastname ?? r.lastName ?? "",
      email: r.email ?? "",
      phone: r.phone ?? "",
      title: r.title ?? "",
      source: r.source ?? "",
      tags: r.tags ?? "",
    }));

    const result = await service.importCsv(ctx, normalized);
    return c.json(result, 200);
  });

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);

    return c.json(
      {
        data: (result.data as ContactRow[]).map(serializeContact),
        pagination: result.pagination,
      },
      200,
    );
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const contact = await service.getById(ctx, id);

    return c.json({ data: serializeContact(contact as ContactRow) }, 200);
  });

  router.openapi(createContactRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const contact = await service.create(ctx, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "created",
      entityType: "contact",
      entityId: (contact as ContactRow).id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeContact(contact as ContactRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const contact = await service.update(ctx, id, body);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "updated",
      entityType: "contact",
      entityId: id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });

    return c.json({ data: serializeContact(contact as ContactRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);

    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "deleted",
      entityType: "contact",
      entityId: id,
      ...meta,
    });

    return c.json({ message: "Contact deleted" }, 200);
  });

  router.openapi(batchRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const result = await service.batch(
      ctx,
      body.action,
      body.ids,
      body.data,
    );

    const meta = extractRequestMeta(c);
    const action = body.action === "delete" ? "batch_deleted" : "batch_updated";
    writeAuditLog({
      ctx,
      action,
      entityType: "contact",
      newValues: { ids: body.ids, action: body.action },
      ...meta,
    });

    return c.json({ count: result.count }, 200);
  });

  return router;
}

export { createContactRouter };
