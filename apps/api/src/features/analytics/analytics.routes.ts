import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createDb } from "@relate/db";
import { contacts, companies, deals, tasks, tickets, pipelines, pipelineStages, activities } from "@relate/db";
import { and, eq, isNull, sql, asc, desc } from "drizzle-orm";

const overviewSchema = z.object({
  totalContacts: z.number(),
  totalCompanies: z.number(),
  openDeals: z.number(),
  openDealValue: z.number(),
  wonRevenue: z.number(),
  openTasks: z.number(),
  overdueTasks: z.number(),
  openTickets: z.number(),
});

const overviewRoute = createRoute({
  method: "get",
  path: "/overview",
  tags: ["Analytics"],
  summary: "Dashboard overview KPIs",
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ data: overviewSchema }) } },
      description: "Overview KPIs",
    },
  },
});

function createAnalyticsRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(overviewRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

    const [contactCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(contacts)
      .where(and(eq(contacts.workspaceId, wsId), isNull(contacts.deletedAt)));

    const [companyCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(companies)
      .where(and(eq(companies.workspaceId, wsId), isNull(companies.deletedAt)));

    const [dealStats] = await db
      .select({
        openCount: sql<number>`count(*) filter (where won_at is null and lost_at is null)::int`,
        openValue: sql<number>`coalesce(sum(value) filter (where won_at is null and lost_at is null), 0)::float`,
        wonRevenue: sql<number>`coalesce(sum(value) filter (where won_at is not null), 0)::float`,
      })
      .from(deals)
      .where(and(eq(deals.workspaceId, wsId), isNull(deals.deletedAt)));

    const [taskStats] = await db
      .select({
        openCount: sql<number>`count(*) filter (where status != 'done' and status != 'cancelled')::int`,
        overdueCount: sql<number>`count(*) filter (where status != 'done' and status != 'cancelled' and due_date < now())::int`,
      })
      .from(tasks)
      .where(and(eq(tasks.workspaceId, wsId), isNull(tasks.deletedAt)));

    const [ticketStats] = await db
      .select({
        openCount: sql<number>`count(*) filter (where status != 'resolved' and status != 'closed')::int`,
      })
      .from(tickets)
      .where(and(eq(tickets.workspaceId, wsId), isNull(tickets.deletedAt)));

    return c.json({
      data: {
        totalContacts: contactCount?.count ?? 0,
        totalCompanies: companyCount?.count ?? 0,
        openDeals: dealStats?.openCount ?? 0,
        openDealValue: dealStats?.openValue ?? 0,
        wonRevenue: dealStats?.wonRevenue ?? 0,
        openTasks: taskStats?.openCount ?? 0,
        overdueTasks: taskStats?.overdueCount ?? 0,
        openTickets: ticketStats?.openCount ?? 0,
      },
    }, 200);
  });

  const funnelSchema = z.object({
    data: z.array(
      z.object({
        stageId: z.string(),
        stageName: z.string(),
        color: z.string(),
        position: z.number(),
        dealCount: z.number(),
        totalValue: z.number(),
      }),
    ),
  });

  const funnelRoute = createRoute({
    method: "get",
    path: "/pipeline-funnel",
    tags: ["Analytics"],
    summary: "Pipeline funnel data",
    responses: {
      200: {
        content: { "application/json": { schema: funnelSchema } },
        description: "Pipeline funnel data",
      },
    },
  });

  router.openapi(funnelRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

    const [defaultPipeline] = await db
      .select()
      .from(pipelines)
      .where(and(eq(pipelines.workspaceId, wsId), eq(pipelines.isDefault, true)))
      .limit(1);

    if (!defaultPipeline) {
      return c.json({ data: [] }, 200);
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
          eq(deals.workspaceId, wsId),
          eq(deals.pipelineId, defaultPipeline.id),
          isNull(deals.deletedAt),
          isNull(deals.wonAt),
          isNull(deals.lostAt),
        ),
      )
      .groupBy(deals.stageId);

    const statsMap = new Map(stageStats.map((s) => [s.stageId, s]));

    const data = stages
      .filter((s) => !s.isWon && !s.isLost)
      .map((stage) => ({
        stageId: stage.id,
        stageName: stage.name,
        color: stage.color,
        position: stage.position,
        dealCount: statsMap.get(stage.id)?.dealCount ?? 0,
        totalValue: statsMap.get(stage.id)?.totalValue ?? 0,
      }));

    return c.json({ data }, 200);
  });

  const upcomingTasksSchema = z.object({
    data: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        dueDate: z.string().nullable(),
        priority: z.string(),
        status: z.string(),
      }),
    ),
  });

  const upcomingTasksRoute = createRoute({
    method: "get",
    path: "/upcoming-tasks",
    tags: ["Analytics"],
    summary: "Upcoming tasks",
    responses: {
      200: {
        content: { "application/json": { schema: upcomingTasksSchema } },
        description: "Upcoming tasks",
      },
    },
  });

  router.openapi(upcomingTasksRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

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
          eq(tasks.workspaceId, wsId),
          isNull(tasks.deletedAt),
          sql`${tasks.status} NOT IN ('done', 'cancelled')`,
        ),
      )
      .orderBy(asc(tasks.dueDate))
      .limit(10);

    return c.json(
      {
        data: rows.map((r) => ({
          ...r,
          dueDate: r.dueDate ? r.dueDate.toISOString() : null,
        })),
      },
      200,
    );
  });

  const revenueOverTimeRoute = createRoute({
    method: "get",
    path: "/revenue-over-time",
    tags: ["Analytics"],
    summary: "Revenue over time",
    request: {
      query: z.object({
        period: z.enum(["7d", "30d", "90d", "12m"]).default("30d"),
      }),
    },
    responses: {
      200: {
        content: {
          "application/json": {
            schema: z.object({
              data: z.array(
                z.object({
                  date: z.string(),
                  revenue: z.number(),
                }),
              ),
            }),
          },
        },
        description: "Revenue over time",
      },
    },
  });

  const recentActivitySchema = z.object({
    data: z.array(
      z.object({
        id: z.string(),
        type: z.string(),
        title: z.string().nullable(),
        body: z.string().nullable(),
        createdAt: z.string(),
        contactId: z.string().nullable(),
        companyId: z.string().nullable(),
        dealId: z.string().nullable(),
      }),
    ),
  });

  const recentActivityRoute = createRoute({
    method: "get",
    path: "/recent-activity",
    tags: ["Analytics"],
    summary: "Recent activity feed",
    responses: {
      200: {
        content: { "application/json": { schema: recentActivitySchema } },
        description: "Recent activities",
      },
    },
  });

  router.openapi(recentActivityRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

    const rows = await db
      .select()
      .from(activities)
      .where(eq(activities.workspaceId, wsId))
      .orderBy(desc(activities.createdAt))
      .limit(15);

    return c.json(
      {
        data: rows.map((r) => ({
          id: r.id,
          type: r.type,
          title: r.title,
          body: r.body,
          createdAt: r.createdAt.toISOString(),
          contactId: r.contactId,
          companyId: r.companyId,
          dealId: r.dealId,
        })),
      },
      200,
    );
  });

  router.openapi(revenueOverTimeRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;
    const { period } = c.req.valid("query");

    const now = new Date();
    let startDate: Date;
    let truncUnit: "day" | "week" | "month";

    switch (period) {
      case "7d":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        truncUnit = "day";
        break;
      case "30d":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 30);
        truncUnit = "day";
        break;
      case "90d":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 90);
        truncUnit = "week";
        break;
      case "12m":
        startDate = new Date(now);
        startDate.setMonth(startDate.getMonth() - 12);
        truncUnit = "month";
        break;
      default:
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 30);
        truncUnit = "day";
    }

    const result = await db.execute(
      sql`
        SELECT date_trunc(${truncUnit}, won_at)::date as date,
               COALESCE(SUM(value::float), 0)::float as revenue
        FROM deals
        WHERE workspace_id = ${wsId}
          AND won_at IS NOT NULL
          AND won_at >= ${startDate}
          AND deleted_at IS NULL
        GROUP BY date_trunc(${truncUnit}, won_at)::date
        ORDER BY date ASC
      `,
    );

    const resultRows = Array.isArray(result) ? result : (result as { rows?: unknown[] }).rows ?? [];
    const data = resultRows.map((r) => {
      const row = r as { date: string | Date; revenue: number };
      const dateStr = typeof row.date === "string" ? row.date : row.date.toISOString().slice(0, 10);
      return { date: dateStr, revenue: Number(row.revenue) };
    });

    return c.json({ data }, 200);
  });

  const dealsRatioSchema = z.object({
    won: z.number(),
    lost: z.number(),
    open: z.number(),
  });

  const dealsRatioRoute = createRoute({
    method: "get",
    path: "/deals-ratio",
    tags: ["Analytics"],
    summary: "Deals won vs lost vs open ratio",
    responses: {
      200: {
        content: { "application/json": { schema: z.object({ data: dealsRatioSchema }) } },
        description: "Deals ratio",
      },
    },
  });

  router.openapi(dealsRatioRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

    const [stats] = await db
      .select({
        won: sql<number>`count(*) filter (where won_at is not null)::int`,
        lost: sql<number>`count(*) filter (where lost_at is not null)::int`,
        open: sql<number>`count(*) filter (where won_at is null and lost_at is null)::int`,
      })
      .from(deals)
      .where(and(eq(deals.workspaceId, wsId), isNull(deals.deletedAt)));

    return c.json({
      data: {
        won: stats?.won ?? 0,
        lost: stats?.lost ?? 0,
        open: stats?.open ?? 0,
      },
    }, 200);
  });

  const ticketsBreakdownSchema = z.object({
    byStatus: z.record(z.string(), z.number()),
    byPriority: z.record(z.string(), z.number()),
  });

  const ticketsBreakdownRoute = createRoute({
    method: "get",
    path: "/tickets-breakdown",
    tags: ["Analytics"],
    summary: "Tickets by status and priority",
    responses: {
      200: {
        content: { "application/json": { schema: z.object({ data: ticketsBreakdownSchema }) } },
        description: "Tickets breakdown",
      },
    },
  });

  router.openapi(ticketsBreakdownRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const wsId = ctx.workspaceId;

    const statusRows = await db
      .select({
        status: tickets.status,
        count: sql<number>`count(*)::int`,
      })
      .from(tickets)
      .where(and(eq(tickets.workspaceId, wsId), isNull(tickets.deletedAt)))
      .groupBy(tickets.status);

    const priorityRows = await db
      .select({
        priority: tickets.priority,
        count: sql<number>`count(*)::int`,
      })
      .from(tickets)
      .where(and(eq(tickets.workspaceId, wsId), isNull(tickets.deletedAt)))
      .groupBy(tickets.priority);

    const byStatus: Record<string, number> = {};
    for (const r of statusRows) {
      byStatus[r.status] = r.count;
    }
    const byPriority: Record<string, number> = {};
    for (const r of priorityRows) {
      byPriority[r.priority] = r.count;
    }

    return c.json({ data: { byStatus, byPriority } }, 200);
  });

  return router;
}

export { createAnalyticsRouter };
