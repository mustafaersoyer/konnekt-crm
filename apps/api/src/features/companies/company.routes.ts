import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { createCompanySchema, updateCompanySchema, companyListQuerySchema, idParamSchema } from "@konnekt/validators";
import { writeAuditLog, extractRequestMeta } from "../../lib/audit";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createCompanyRepository } from "./company.repository";
import { createCompanyService } from "./company.service";
import { createDb } from "@konnekt/db";

const companyResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  domain: z.string().nullable(),
  industry: z.string().nullable(),
  size: z.string().nullable(),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  logoUrl: z.string().nullable(),
  tags: z.array(z.string()).nullable(),
  customFields: z.record(z.unknown()),
  ownerId: z.string().uuid().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Companies"],
  summary: "List companies",
  request: { query: companyListQuerySchema },
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ data: z.array(companyResponseSchema), pagination: z.object({ page: z.number(), pageSize: z.number(), total: z.number(), totalPages: z.number() }) }) } },
      description: "Paginated list of companies",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Companies"],
  summary: "Get a company",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ data: companyResponseSchema }) } },
      description: "Company details",
    },
  },
});

const createCompanyRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Companies"],
  summary: "Create a company",
  request: { body: { content: { "application/json": { schema: createCompanySchema } } } },
  responses: {
    201: {
      content: { "application/json": { schema: z.object({ data: companyResponseSchema }) } },
      description: "Company created",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Companies"],
  summary: "Update a company",
  request: { params: idParamSchema, body: { content: { "application/json": { schema: updateCompanySchema } } } },
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ data: companyResponseSchema }) } },
      description: "Company updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Companies"],
  summary: "Delete a company",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ message: z.string() }) } },
      description: "Company deleted",
    },
  },
});

interface CompanyRow {
  id: string;
  workspaceId: string;
  name: string;
  domain: string | null;
  industry: string | null;
  size: string | null;
  address: string | null;
  phone: string | null;
  logoUrl: string | null;
  tags: string[] | null;
  customFields: Record<string, unknown>;
  ownerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

function serializeCompany(row: CompanyRow) {
  return {
    id: row.id,
    name: row.name,
    domain: row.domain,
    industry: row.industry,
    size: row.size,
    address: row.address,
    phone: row.phone,
    logoUrl: row.logoUrl,
    tags: row.tags,
    customFields: row.customFields as Record<string, unknown>,
    ownerId: row.ownerId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function createCompanyRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createCompanyRepository(db);
  const service = createCompanyService(repo);
  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(listRoute, async (c) => {
    const query = c.req.valid("query");
    const ctx = getWorkspaceContext(c);
    const result = await service.list(ctx, query);
    return c.json({ data: (result.data as CompanyRow[]).map(serializeCompany), pagination: result.pagination }, 200);
  });

  router.openapi(getRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    const company = await service.getById(ctx, id);
    return c.json({ data: serializeCompany(company as CompanyRow) }, 200);
  });

  router.openapi(createCompanyRoute, async (c) => {
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const company = await service.create(ctx, body);
    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "created",
      entityType: "company",
      entityId: company.id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });
    return c.json({ data: serializeCompany(company as CompanyRow) }, 201);
  });

  router.openapi(updateRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const ctx = getWorkspaceContext(c);
    const company = await service.update(ctx, id, body);
    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "updated",
      entityType: "company",
      entityId: id,
      newValues: body as Record<string, unknown>,
      ...meta,
    });
    return c.json({ data: serializeCompany(company as CompanyRow) }, 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { id } = c.req.valid("param");
    const ctx = getWorkspaceContext(c);
    await service.delete(ctx, id);
    const meta = extractRequestMeta(c);
    writeAuditLog({
      ctx,
      action: "deleted",
      entityType: "company",
      entityId: id,
      ...meta,
    });
    return c.json({ message: "Company deleted" }, 200);
  });

  return router;
}

export { createCompanyRouter };
