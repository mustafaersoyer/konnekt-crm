import { CACHE_TTL } from "@konnekt/config";
import { cacheGet, cacheSet, buildCacheKey } from "../../lib/cache";
import type { AnalyticsRepository } from "./analytics.repository";

function resolvePeriodParams(period: string) {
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

  return { startDate, truncUnit };
}

async function cached<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) return hit;

  const data = await fn();
  await cacheSet(key, data, ttl);
  return data;
}

export function createAnalyticsService(repo: AnalyticsRepository) {
  return {
    async getOverviewStats(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "overview");
      return cached(key, CACHE_TTL.SHORT, () => repo.getOverviewStats(workspaceId));
    },

    async getRevenueOverTime(workspaceId: string, period: string) {
      const key = buildCacheKey("analytics", workspaceId, "revenue", period);
      const { startDate, truncUnit } = resolvePeriodParams(period);
      return cached(key, CACHE_TTL.MEDIUM, () =>
        repo.getRevenueOverTime(workspaceId, startDate, truncUnit),
      );
    },

    async getDealsRatio(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "dealsRatio");
      return cached(key, CACHE_TTL.MEDIUM, () => repo.getDealsRatio(workspaceId));
    },

    async getTicketsBreakdown(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "ticketsBreakdown");
      return cached(key, CACHE_TTL.MEDIUM, () => repo.getTicketsBreakdown(workspaceId));
    },

    async getPipelineFunnel(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "pipelineFunnel");
      return cached(key, CACHE_TTL.SHORT, () => repo.getPipelineFunnel(workspaceId));
    },

    async getUpcomingTasks(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "upcomingTasks");
      return cached(key, CACHE_TTL.SHORT, () => repo.getUpcomingTasks(workspaceId));
    },

    async getRecentActivity(workspaceId: string) {
      const key = buildCacheKey("analytics", workspaceId, "recentActivity");
      return cached(key, CACHE_TTL.SHORT, () => repo.getRecentActivity(workspaceId));
    },
  };
}

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;
