import { and, eq, isNull, ilike, desc, asc, gt, lt, sql } from "drizzle-orm";
import type { Database } from "@relate/db";
import { tickets, ticketComments } from "@relate/db";
import type { TicketListQuery, CreateTicketInput, UpdateTicketInput } from "@relate/validators";

export function createTicketRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: TicketListQuery) {
      const { cursor, limit, q, status, priority, assigneeId, contactId, sortBy, sortOrder } =
        query;
      const fetchLimit = limit + 1;

      const conditions = [
        eq(tickets.workspaceId, workspaceId),
        isNull(tickets.deletedAt),
      ];

      if (q) {
        conditions.push(ilike(tickets.subject, `%${q}%`));
      }
      if (status) conditions.push(eq(tickets.status, status));
      if (priority) conditions.push(eq(tickets.priority, priority));
      if (assigneeId) conditions.push(eq(tickets.assigneeId, assigneeId));
      if (contactId) conditions.push(eq(tickets.contactId, contactId));

      if (cursor) {
        const direction = sortOrder === "asc" ? gt : lt;
        conditions.push(direction(tickets.id, cursor));
      }

      const orderFn = sortOrder === "asc" ? asc : desc;
      const sortColumn = {
        subject: tickets.subject,
        status: tickets.status,
        priority: tickets.priority,
        createdAt: tickets.createdAt,
        updatedAt: tickets.updatedAt,
      }[sortBy] ?? tickets.createdAt;

      const rows = await db
        .select()
        .from(tickets)
        .where(and(...conditions))
        .orderBy(orderFn(sortColumn), desc(tickets.id))
        .limit(fetchLimit);

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore && data.length > 0 ? data[data.length - 1]!.id : null;

      return { data, nextCursor, hasMore };
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(tickets)
        .where(
          and(
            eq(tickets.id, id),
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, data: CreateTicketInput) {
      const [row] = await db
        .insert(tickets)
        .values({
          workspaceId,
          subject: data.subject,
          description: data.description,
          status: data.status,
          priority: data.priority,
          contactId: data.contactId,
          companyId: data.companyId,
          assigneeId: data.assigneeId,
          tags: data.tags,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateTicketInput) {
      const [row] = await db
        .update(tickets)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(tickets.id, id),
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async resolve(workspaceId: string, id: string) {
      const [row] = await db
        .update(tickets)
        .set({
          status: "resolved",
          resolvedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(tickets.id, id),
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async close(workspaceId: string, id: string) {
      const [row] = await db
        .update(tickets)
        .set({
          status: "closed",
          closedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(tickets.id, id),
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async softDelete(workspaceId: string, id: string) {
      const [row] = await db
        .update(tickets)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(tickets.id, id),
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async count(workspaceId: string) {
      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(tickets)
        .where(
          and(
            eq(tickets.workspaceId, workspaceId),
            isNull(tickets.deletedAt),
          ),
        );

      return result?.count ?? 0;
    },

    async addComment(
      ticketId: string,
      authorId: string,
      body: string,
      isInternal: boolean,
    ) {
      const [row] = await db
        .insert(ticketComments)
        .values({
          ticketId,
          authorId,
          body,
          isInternal,
        })
        .returning();

      return row!;
    },

    async findComments(ticketId: string) {
      return db
        .select()
        .from(ticketComments)
        .where(eq(ticketComments.ticketId, ticketId))
        .orderBy(asc(ticketComments.createdAt));
    },
  };
}

export type TicketRepository = ReturnType<typeof createTicketRepository>;
