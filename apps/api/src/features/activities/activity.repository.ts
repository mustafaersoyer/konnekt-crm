import { and, eq, desc, sql } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { activities } from "@konnekt/db";
import type { ActivityListQuery, CreateActivityInput } from "@konnekt/validators";
import { encodeCursor, decodeCursor, keysetCondition } from "../../lib/cursor";

export function createActivityRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: ActivityListQuery) {
      const { cursor, limit, contactId, companyId, dealId, ticketId, type } = query;
      const fetchLimit = limit + 1;

      const conditions = [eq(activities.workspaceId, workspaceId)];

      if (contactId) conditions.push(eq(activities.contactId, contactId));
      if (companyId) conditions.push(eq(activities.companyId, companyId));
      if (dealId) conditions.push(eq(activities.dealId, dealId));
      if (ticketId) conditions.push(eq(activities.ticketId, ticketId));
      if (type) conditions.push(eq(activities.type, type));

      if (cursor) {
        const decoded = decodeCursor(cursor);
        conditions.push(
          keysetCondition(
            activities.createdAt,
            activities.id,
            decoded,
            "desc",
            (v) => (v ? new Date(v as string) : v),
          ),
        );
      }

      const rows = await db
        .select()
        .from(activities)
        .where(and(...conditions))
        .orderBy(desc(activities.createdAt), desc(activities.id))
        .limit(fetchLimit);

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const last = data[data.length - 1];
      const nextCursor = hasMore && last
        ? encodeCursor(last.createdAt, last.id)
        : null;

      return { data, nextCursor, hasMore };
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(activities)
        .where(
          and(
            eq(activities.id, id),
            eq(activities.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, userId: string, data: CreateActivityInput) {
      const [row] = await db
        .insert(activities)
        .values({
          workspaceId,
          type: data.type,
          title: data.title,
          body: data.body,
          metadata: data.metadata ?? {},
          contactId: data.contactId,
          companyId: data.companyId,
          dealId: data.dealId,
          ticketId: data.ticketId,
          createdBy: userId,
        })
        .returning();

      return row!;
    },

    async delete(workspaceId: string, id: string) {
      const [row] = await db
        .delete(activities)
        .where(
          and(
            eq(activities.id, id),
            eq(activities.workspaceId, workspaceId),
          ),
        )
        .returning({ id: activities.id });

      return row ?? null;
    },

    async countByEntity(
      workspaceId: string,
      entityType: "contact" | "company" | "deal" | "ticket",
      entityId: string,
    ) {
      const column = {
        contact: activities.contactId,
        company: activities.companyId,
        deal: activities.dealId,
        ticket: activities.ticketId,
      }[entityType];

      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(activities)
        .where(
          and(
            eq(activities.workspaceId, workspaceId),
            eq(column, entityId),
          ),
        );

      return result?.count ?? 0;
    },
  };
}

export type ActivityRepository = ReturnType<typeof createActivityRepository>;
