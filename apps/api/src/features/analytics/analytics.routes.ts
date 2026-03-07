import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createDb } from "@konnekt/db";
import { createAnalyticsRepository } from "./analytics.repository";
import { createAnalyticsService } from "./analytics.service";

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

function createAnalyticsRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createAnalyticsRepository(db);
  const service = createAnalyticsService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(overviewRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getOverviewStats(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  router.openapi(funnelRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getPipelineFunnel(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  router.openapi(upcomingTasksRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getUpcomingTasks(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  router.openapi(revenueOverTimeRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const { period } = c.req.valid("query");
    const data = await service.getRevenueOverTime(ctx.workspaceId, period);
    return c.json({ data }, 200);
  });

  router.openapi(recentActivityRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getRecentActivity(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  router.openapi(dealsRatioRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getDealsRatio(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  router.openapi(ticketsBreakdownRoute, async (c) => {
    const ctx = getWorkspaceContext(c);
    const data = await service.getTicketsBreakdown(ctx.workspaceId);
    return c.json({ data }, 200);
  });

  return router;
}

export { createAnalyticsRouter };
