import { and, eq, isNull, ilike, desc, asc, gt, lt, sql, lte, ne } from "drizzle-orm";
import type { Database } from "@relate/db";
import { tasks } from "@relate/db";
import type { TaskListQuery, CreateTaskInput, UpdateTaskInput } from "@relate/validators";

export function createTaskRepository(db: Database) {
  return {
    async findAll(workspaceId: string, query: TaskListQuery) {
      const {
        cursor,
        limit,
        q,
        status,
        priority,
        assigneeId,
        contactId,
        dealId,
        overdue,
        sortBy,
        sortOrder,
      } = query;
      const fetchLimit = limit + 1;

      const conditions = [
        eq(tasks.workspaceId, workspaceId),
        isNull(tasks.deletedAt),
      ];

      if (q) {
        conditions.push(
          ilike(tasks.title, `%${q}%`),
        );
      }

      if (status) {
        conditions.push(eq(tasks.status, status));
      }

      if (priority) {
        conditions.push(eq(tasks.priority, priority));
      }

      if (assigneeId) {
        conditions.push(eq(tasks.assigneeId, assigneeId));
      }

      if (contactId) {
        conditions.push(eq(tasks.contactId, contactId));
      }

      if (dealId) {
        conditions.push(eq(tasks.dealId, dealId));
      }

      if (overdue) {
        conditions.push(lt(tasks.dueDate, new Date()));
        conditions.push(ne(tasks.status, "done"));
      }

      if (cursor) {
        const direction = sortOrder === "asc" ? gt : lt;
        conditions.push(direction(tasks.id, cursor));
      }

      const orderFn = sortOrder === "asc" ? asc : desc;

      const sortColumn = {
        title: tasks.title,
        status: tasks.status,
        priority: tasks.priority,
        dueDate: tasks.dueDate,
        createdAt: tasks.createdAt,
      }[sortBy] ?? tasks.createdAt;

      const rows = await db
        .select()
        .from(tasks)
        .where(and(...conditions))
        .orderBy(orderFn(sortColumn), desc(tasks.id))
        .limit(fetchLimit);

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore && data.length > 0 ? data[data.length - 1]!.id : null;

      return { data, nextCursor, hasMore };
    },

    async findById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.id, id),
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async create(workspaceId: string, userId: string, data: CreateTaskInput) {
      const [row] = await db
        .insert(tasks)
        .values({
          workspaceId,
          title: data.title,
          description: data.description,
          status: data.status ?? "todo",
          priority: data.priority ?? "medium",
          dueDate: data.dueDate,
          assigneeId: data.assigneeId,
          contactId: data.contactId,
          dealId: data.dealId,
          createdBy: userId,
        })
        .returning();

      return row!;
    },

    async update(workspaceId: string, id: string, data: UpdateTaskInput) {
      const [row] = await db
        .update(tasks)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(tasks.id, id),
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async complete(workspaceId: string, id: string) {
      const [row] = await db
        .update(tasks)
        .set({
          status: "done",
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(tasks.id, id),
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async softDelete(workspaceId: string, id: string) {
      const [row] = await db
        .update(tasks)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(tasks.id, id),
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
          ),
        )
        .returning();

      return row ?? null;
    },

    async count(workspaceId: string) {
      const [result] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(tasks)
        .where(
          and(
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
          ),
        );

      return result?.count ?? 0;
    },
  };
}

export type TaskRepository = ReturnType<typeof createTaskRepository>;
