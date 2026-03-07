import { and, eq, isNull, sql, asc, desc } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import {
  contacts,
  companies,
  deals,
  tasks,
  tickets,
  pipelines,
  pipelineStages,
  activities,
} from "@konnekt/db";

export function createAnalyticsRepository(db: Database) {
  return {
    async getOverviewStats(workspaceId: string) {
      const [contactCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contacts)
        .where(and(eq(contacts.workspaceId, workspaceId), isNull(contacts.deletedAt)));

      const [companyCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(companies)
        .where(and(eq(companies.workspaceId, workspaceId), isNull(companies.deletedAt)));

      const [dealStats] = await db
        .select({
          openCount: sql<number>`count(*) filter (where won_at is null and lost_at is null)::int`,
          openValue: sql<number>`coalesce(sum(value) filter (where won_at is null and lost_at is null), 0)::float`,
          wonRevenue: sql<number>`coalesce(sum(value) filter (where won_at is not null), 0)::float`,
        })
        .from(deals)
        .where(and(eq(deals.workspaceId, workspaceId), isNull(deals.deletedAt)));

      const [taskStats] = await db
        .select({
          openCount: sql<number>`count(*) filter (where status != 'done' and status != 'cancelled')::int`,
          overdueCount: sql<number>`count(*) filter (where status != 'done' and status != 'cancelled' and due_date < now())::int`,
        })
        .from(tasks)
        .where(and(eq(tasks.workspaceId, workspaceId), isNull(tasks.deletedAt)));

      const [ticketStats] = await db
        .select({
          openCount: sql<number>`count(*) filter (where status != 'resolved' and status != 'closed')::int`,
        })
        .from(tickets)
        .where(and(eq(tickets.workspaceId, workspaceId), isNull(tickets.deletedAt)));

      return {
        totalContacts: contactCount?.count ?? 0,
        totalCompanies: companyCount?.count ?? 0,
        openDeals: dealStats?.openCount ?? 0,
        openDealValue: dealStats?.openValue ?? 0,
        wonRevenue: dealStats?.wonRevenue ?? 0,
        openTasks: taskStats?.openCount ?? 0,
        overdueTasks: taskStats?.overdueCount ?? 0,
        openTickets: ticketStats?.openCount ?? 0,
      };
    },

    async getRevenueOverTime(
      workspaceId: string,
      startDate: Date,
      truncUnit: "day" | "week" | "month",
    ) {
      const truncExpr = sql.raw(`date_trunc('${truncUnit}', won_at)::date`);
      const result = await db.execute(
        sql`
          SELECT ${truncExpr} as date,
                 COALESCE(SUM(value::float), 0)::float as revenue
          FROM deals
          WHERE workspace_id = ${workspaceId}
            AND won_at IS NOT NULL
            AND won_at >= ${startDate}
            AND deleted_at IS NULL
          GROUP BY 1
          ORDER BY 1 ASC
        `,
      );

      const resultRows = Array.isArray(result)
        ? result
        : (result as { rows?: unknown[] }).rows ?? [];

      return resultRows.map((r) => {
        const row = r as { date: string | Date; revenue: number };
        const dateStr =
          typeof row.date === "string" ? row.date : row.date.toISOString().slice(0, 10);
        return { date: dateStr, revenue: Number(row.revenue) };
      });
    },

    async getDealsRatio(workspaceId: string) {
      const [stats] = await db
        .select({
          won: sql<number>`count(*) filter (where won_at is not null)::int`,
          lost: sql<number>`count(*) filter (where lost_at is not null)::int`,
          open: sql<number>`count(*) filter (where won_at is null and lost_at is null)::int`,
        })
        .from(deals)
        .where(and(eq(deals.workspaceId, workspaceId), isNull(deals.deletedAt)));

      return {
        won: stats?.won ?? 0,
        lost: stats?.lost ?? 0,
        open: stats?.open ?? 0,
      };
    },

    async getTicketsBreakdown(workspaceId: string) {
      const statusRows = await db
        .select({
          status: tickets.status,
          count: sql<number>`count(*)::int`,
        })
        .from(tickets)
        .where(and(eq(tickets.workspaceId, workspaceId), isNull(tickets.deletedAt)))
        .groupBy(tickets.status);

      const priorityRows = await db
        .select({
          priority: tickets.priority,
          count: sql<number>`count(*)::int`,
        })
        .from(tickets)
        .where(and(eq(tickets.workspaceId, workspaceId), isNull(tickets.deletedAt)))
        .groupBy(tickets.priority);

      const byStatus: Record<string, number> = {};
      for (const r of statusRows) {
        byStatus[r.status] = r.count;
      }
      const byPriority: Record<string, number> = {};
      for (const r of priorityRows) {
        byPriority[r.priority] = r.count;
      }

      return { byStatus, byPriority };
    },

    async getPipelineFunnel(workspaceId: string) {
      const [defaultPipeline] = await db
        .select()
        .from(pipelines)
        .where(and(eq(pipelines.workspaceId, workspaceId), eq(pipelines.isDefault, true)))
        .limit(1);

      if (!defaultPipeline) {
        return [];
      }

      const stages = await db
        .select()
        .from(pipelineStages)
        .where(eq(pipelineStages.pipelineId, defaultPipeline.id))
        .orderBy(asc(pipelineStages.position));

      const stageStats = await db
        .select({
          stageId: deals.stageId,
          dealCount: sql<number>`count(*)::int`,
          totalValue: sql<number>`coalesce(sum(${deals.value}), 0)::float`,
        })
        .from(deals)
        .where(
          and(
            eq(deals.workspaceId, workspaceId),
            eq(deals.pipelineId, defaultPipeline.id),
            isNull(deals.deletedAt),
            isNull(deals.wonAt),
            isNull(deals.lostAt),
          ),
        )
        .groupBy(deals.stageId);

      const statsMap = new Map(stageStats.map((s) => [s.stageId, s]));

      return stages
        .filter((s) => !s.isWon && !s.isLost)
        .map((stage) => ({
          stageId: stage.id,
          stageName: stage.name,
          color: stage.color,
          position: stage.position,
          dealCount: statsMap.get(stage.id)?.dealCount ?? 0,
          totalValue: statsMap.get(stage.id)?.totalValue ?? 0,
        }));
    },

    async getUpcomingTasks(workspaceId: string) {
      const rows = await db
        .select({
          id: tasks.id,
          title: tasks.title,
          dueDate: tasks.dueDate,
          priority: tasks.priority,
          status: tasks.status,
        })
        .from(tasks)
        .where(
          and(
            eq(tasks.workspaceId, workspaceId),
            isNull(tasks.deletedAt),
            sql`${tasks.status} NOT IN ('done', 'cancelled')`,
          ),
        )
        .orderBy(asc(tasks.dueDate))
        .limit(10);

      return rows.map((r) => ({
        ...r,
        dueDate: r.dueDate ? r.dueDate.toISOString() : null,
      }));
    },

    async getRecentActivity(workspaceId: string) {
      const rows = await db
        .select()
        .from(activities)
        .where(eq(activities.workspaceId, workspaceId))
        .orderBy(desc(activities.createdAt))
        .limit(15);

      return rows.map((r) => ({
        id: r.id,
        type: r.type,
        title: r.title,
        body: r.body,
        createdAt: r.createdAt.toISOString(),
        contactId: r.contactId,
        companyId: r.companyId,
        dealId: r.dealId,
      }));
    },
  };
}

export type AnalyticsRepository = ReturnType<typeof createAnalyticsRepository>;
