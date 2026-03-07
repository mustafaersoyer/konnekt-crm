import type { WorkspaceContext } from "@konnekt/types";
import { getRedis } from "../../lib/redis";
import { logger } from "../../lib/logger";
import type { SearchRepository, SearchResultRow } from "./search.repository";

const CACHE_TTL_SECONDS = 30;

interface SearchResults {
  contacts: SearchResultRow[];
  companies: SearchResultRow[];
  deals: SearchResultRow[];
}

type SearchType = "all" | "contacts" | "companies" | "deals";

export function createSearchService(repo: SearchRepository) {
  function cacheKey(workspaceId: string, query: string, type: SearchType) {
    return `search:${workspaceId}:${type}:${query.toLowerCase().trim()}`;
  }

  async function getCached(key: string): Promise<SearchResults | null> {
    try {
      const raw = await getRedis().get(key);
      if (raw) return JSON.parse(raw) as SearchResults;
    } catch (err) {
      logger.warn({ err }, "Search cache read failed, proceeding without cache");
    }
    return null;
  }

  async function setCache(key: string, data: SearchResults): Promise<void> {
    try {
      await getRedis().set(key, JSON.stringify(data), "EX", CACHE_TTL_SECONDS);
    } catch (err) {
      logger.warn({ err }, "Search cache write failed");
    }
  }

  return {
    async search(
      ctx: WorkspaceContext,
      query: string,
      type: SearchType = "all",
      limit = 10,
    ): Promise<SearchResults> {
      const key = cacheKey(ctx.workspaceId, query, type);
      const cached = await getCached(key);
      if (cached) return cached;

      const [contacts, companies, deals] = await Promise.all([
        type === "all" || type === "contacts"
          ? repo.searchContacts(ctx.workspaceId, query, limit)
          : Promise.resolve([]),
        type === "all" || type === "companies"
          ? repo.searchCompanies(ctx.workspaceId, query, limit)
          : Promise.resolve([]),
        type === "all" || type === "deals"
          ? repo.searchDeals(ctx.workspaceId, query, limit)
          : Promise.resolve([]),
      ]);

      const results: SearchResults = { contacts, companies, deals };
      await setCache(key, results);
      return results;
    },
  };
}

export type SearchService = ReturnType<typeof createSearchService>;
