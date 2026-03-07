import { and, eq, isNull, ilike, or, desc, asc, sql } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { companies } from "@konnekt/db";
import type { CompanyListQuery, CreateCompanyInput, UpdateCompanyInput } from "@konnekt/validators";

export function createCompanyRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: CompanyListQuery) {
      const { page, pageSize, q, ownerId, industry, sortBy, sortOrder } = query;
      const offset = (page - 1) * pageSize;

      const conditions = [
        eq(companies.workspaceId, workspaceId),
        isNull(companies.deletedAt),
      ];

      if (q) {
        conditions.push(
          or(
            ilike(companies.name, `%${q}%`),
            ilike(companies.domain, `%${q}%`),
          )!,
        );
      }

      if (ownerId) conditions.push(eq(companies.ownerId, ownerId));
      if (industry) conditions.push(eq(companies.industry, industry));

      const whereClause = and(...conditions);
      const orderFn = sortOrder === "asc" ? asc : desc;
      const sortColumn = {
        name: companies.name,
        industry: companies.industry,
        createdAt: companies.createdAt,
        updatedAt: companies.updatedAt,
      }[sortBy] ?? companies.createdAt;

      const [countResult, rows] = await Promise.all([
        db.select({ count: sql<number>`count(*)::int` }).from(companies).where(whereClause),
        db.select().from(companies).where(whereClause)
          .orderBy(orderFn(sortColumn), desc(companies.id))
          .limit(pageSize).offset(offset),
      ]);

      const total = countResult[0]?.count ?? 0;
      return {
        data: rows,
        pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
      };
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(companies)
        .where(and(eq(companies.id, id), eq(companies.workspaceId, workspaceId), isNull(companies.deletedAt)))
        .limit(1);
      return row ?? null;
    },

    async findByDomain(workspaceId: string, domain: string) {
      const [row] = await db
        .select()
        .from(companies)
        .where(and(eq(companies.workspaceId, workspaceId), eq(companies.domain, domain), isNull(companies.deletedAt)))
        .limit(1);
      return row ?? null;
    },

    async create(workspaceId: string, data: CreateCompanyInput) {
      const [row] = await db
        .insert(companies)
        .values({
          workspaceId,
          name: data.name,
          domain: data.domain,
          industry: data.industry,
          size: data.size,
          address: data.address,
          phone: data.phone,
          tags: data.tags,
          customFields: data.customFields,
          ownerId: data.ownerId,
        })
        .returning();
      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateCompanyInput) {
      const [row] = await db
        .update(companies)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(companies.id, id), eq(companies.workspaceId, workspaceId), isNull(companies.deletedAt)))
        .returning();
      return row ?? null;
    },

    async softDelete(workspaceId: string, id: string) {
      const [row] = await db
        .update(companies)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(and(eq(companies.id, id), eq(companies.workspaceId, workspaceId), isNull(companies.deletedAt)))
        .returning();
      return row ?? null;
    },

    async count(workspaceId: string) {
      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(companies)
        .where(and(eq(companies.workspaceId, workspaceId), isNull(companies.deletedAt)));
      return result?.count ?? 0;
    },
  };
}

export type CompanyRepository = ReturnType<typeof createCompanyRepository>;
