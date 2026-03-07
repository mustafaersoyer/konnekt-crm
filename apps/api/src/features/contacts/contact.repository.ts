import { and, eq, isNull, ilike, or, sql, desc, asc, inArray } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { contacts } from "@konnekt/db";
import type { ContactListQuery, CreateContactInput, UpdateContactInput } from "@konnekt/validators";

export interface ContactRow {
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
}

export function createContactRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: ContactListQuery) {
      const { page, pageSize, q, ownerId, companyId, tags, sortBy, sortOrder } = query;
      const offset = (page - 1) * pageSize;

      const conditions = [
        eq(contacts.workspaceId, workspaceId),
        isNull(contacts.deletedAt),
      ];

      if (q) {
        conditions.push(
          or(
            ilike(contacts.firstName, `%${q}%`),
            ilike(contacts.lastName, `%${q}%`),
            ilike(contacts.email, `%${q}%`),
          )!,
        );
      }

      if (ownerId) {
        conditions.push(eq(contacts.ownerId, ownerId));
      }

      const orderFn = sortOrder === "asc" ? asc : desc;
      const sortColumn = {
        firstName: contacts.firstName,
        lastName: contacts.lastName,
        email: contacts.email,
        createdAt: contacts.createdAt,
        updatedAt: contacts.updatedAt,
      }[sortBy] ?? contacts.createdAt;

      const whereClause = and(...conditions);

      const [countResult, rows] = await Promise.all([
        db.select({ count: sql<number>`count(*)::int` }).from(contacts).where(whereClause),
        db.select().from(contacts).where(whereClause)
          .orderBy(orderFn(sortColumn), desc(contacts.id))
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
        .from(contacts)
        .where(
          and(
            eq(contacts.id, id),
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async findByEmail(workspaceId: string, email: string) {
      const [row] = await db
        .select()
        .from(contacts)
        .where(
          and(
            eq(contacts.workspaceId, workspaceId),
            eq(contacts.email, email),
            isNull(contacts.deletedAt),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, data: CreateContactInput) {
      const [row] = await db
        .insert(contacts)
      .values({
        workspaceId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        title: data.title,
        source: data.source,
        tags: data.tags,
        customFields: data.customFields,
        ownerId: data.ownerId,
      })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateContactInput) {
      const [row] = await db
        .update(contacts)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(contacts.id, id),
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async softDelete(workspaceId: string, id: string) {
      const [row] = await db
        .update(contacts)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(contacts.id, id),
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async findAllForExport(workspaceId: string) {
      return db
        .select({
          firstName: contacts.firstName,
          lastName: contacts.lastName,
          email: contacts.email,
          phone: contacts.phone,
          title: contacts.title,
          source: contacts.source,
          tags: contacts.tags,
        })
        .from(contacts)
        .where(
          and(
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
          ),
        );
    },

    async count(workspaceId: string) {
      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contacts)
        .where(
          and(
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
          ),
        );

      return result?.count ?? 0;
    },

    async batchSoftDelete(workspaceId: string, ids: string[]) {
      if (ids.length === 0) return 0;
      const result = await db
        .update(contacts)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
            inArray(contacts.id, ids),
          ),
        );
      return result.rowCount ?? 0;
    },

    async batchUpdate(
      workspaceId: string,
      ids: string[],
      data: Partial<UpdateContactInput>,
    ) {
      if (ids.length === 0) return 0;

      if (data.tags !== undefined && data.tags.length > 0) {
        const newTags = data.tags;
        const result = await db.execute(
          sql`UPDATE contacts
              SET tags = (
                SELECT ARRAY(SELECT DISTINCT unnest_val
                  FROM unnest(COALESCE(tags, '{}') || ${newTags}::text[]) AS unnest_val)
              ),
              updated_at = now()
              WHERE workspace_id = ${workspaceId}
                AND deleted_at IS NULL
                AND id = ANY(${ids})`,
        );
        return (result as { rowCount?: number }).rowCount ?? 0;
      }

      const setData: Record<string, unknown> = { updatedAt: new Date() };
      for (const [key, value] of Object.entries(data)) {
        if (key !== "tags" && value !== undefined) {
          setData[key] = value;
        }
      }

      const result = await db
        .update(contacts)
        .set(setData as Record<string, Date | string | number | null | string[]>)
        .where(
          and(
            eq(contacts.workspaceId, workspaceId),
            isNull(contacts.deletedAt),
            inArray(contacts.id, ids),
          ),
        );
      return result.rowCount ?? 0;
    },
  };
}

export type ContactRepository = ReturnType<typeof createContactRepository>;
