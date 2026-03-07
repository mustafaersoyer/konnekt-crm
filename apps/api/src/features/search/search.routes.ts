import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { requireAuth } from "../../middleware/auth";
import { workspaceContext, getWorkspaceContext } from "../../middleware/workspace-context";
import { createSearchRepository } from "./search.repository";
import { createSearchService } from "./search.service";
import { createDb } from "@konnekt/db";
import { ValidationError } from "../../lib/errors";

const searchResultSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  subtitle: z.string().nullable(),
  rank: z.number(),
});

const searchResponseSchema = z.object({
  contacts: z.array(searchResultSchema),
  companies: z.array(searchResultSchema),
  deals: z.array(searchResultSchema),
});

const searchQuerySchema = z.object({
  q: z.string().min(1).openapi({ description: "Search query" }),
  type: z
    .enum(["all", "contacts", "companies", "deals"])
    .default("all")
    .openapi({ description: "Entity type to search" }),
});

const searchRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Search"],
  summary: "Full-text search across contacts, companies, and deals",
  request: { query: searchQuerySchema },
  responses: {
    200: {
      content: {
        "application/json": { schema: searchResponseSchema },
      },
      description: "Search results grouped by type",
    },
  },
});

function createSearchRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const repo = createSearchRepository(db);
  const service = createSearchService(repo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);
  router.use("*", workspaceContext);

  router.openapi(searchRoute, async (c) => {
    const { q, type } = c.req.valid("query");

    if (q.length > 200) {
      throw new ValidationError("Search query must be 200 characters or less");
    }

    const ctx = getWorkspaceContext(c);
    const results = await service.search(ctx, q, type, 10);

    return c.json(results, 200);
  });

  return router;
}

export { createSearchRouter };
