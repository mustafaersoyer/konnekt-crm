import { and, eq, isNull, ilike, or, sql, desc, asc, gt, lt, inArray } from "drizzle-orm";
import type { Database } from "@relate/db";
import { contacts } from "@relate/db";
import type { ContactListQuery, CreateContactInput, UpdateContactInput } from "@relate/validators";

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
      const { cursor, limit, q, ownerId, companyId, tags, sortBy, sortOrder } = query;
      const fetchLimit = limit + 1;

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

      if (cursor) {
        const direction = sortOrder === "asc" ? gt : lt;
        conditions.push(direction(contacts.id, cursor));
      }

      const orderFn = sortOrder === "asc" ? asc : desc;

      const sortColumn = {
        firstName: contacts.firstName,
        lastName: contacts.lastName,
        email: contacts.email,
        createdAt: contacts.createdAt,
        updatedAt: contacts.updatedAt,
      }[sortBy] ?? contacts.createdAt;

      const rows = await db
        .select()
        .from(contacts)
        .where(and(...conditions))
        .orderBy(orderFn(sortColumn), desc(contacts.id))
        .limit(fetchLimit);

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore && data.length > 0 ? data[data.length - 1]!.id : null;

      return { data, nextCursor, hasMore };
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
      const setData: Record<string, unknown> = {
        ...data,
        updatedAt: new Date(),
      };
      if (data.tags !== undefined) {
        const rows = await db
          .select({ id: contacts.id, tags: contacts.tags })
          .from(contacts)
          .where(
            and(
              eq(contacts.workspaceId, workspaceId),
              isNull(contacts.deletedAt),
              inArray(contacts.id, ids),
            ),
          );
        let updated = 0;
        for (const row of rows) {
          const existing = (row.tags ?? []) as string[];
          const merged = [...new Set([...existing, ...data.tags!])];
          const [r] = await db
            .update(contacts)
            .set({ tags: merged, updatedAt: new Date() })
            .where(eq(contacts.id, row.id))
            .returning();
          if (r) updated++;
        }
        return updated;
      }
      delete setData.tags;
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
