import { sql } from "drizzle-orm";
import type { Database } from "@konnekt/db";

export interface SearchResultRow {
  id: string;
  name: string;
  subtitle: string | null;
  rank: number;
}

async function ftsSearchWithFallback(
  db: Database,
  tableName: string,
  nameExpr: string,
  subtitleColumn: string,
  ftsColumns: string,
  ilikeColumns: string[],
  workspaceId: string,
  query: string,
  limit: number,
): Promise<SearchResultRow[]> {
  const ftsResults = await db.execute(
    sql`SELECT id,
               ${sql.raw(nameExpr)} AS name,
               ${sql.raw(subtitleColumn)} AS subtitle,
               ts_rank(
                 to_tsvector('english', ${sql.raw(ftsColumns)}),
                 plainto_tsquery('english', ${query})
               ) AS rank
        FROM ${sql.raw(tableName)}
        WHERE workspace_id = ${workspaceId}
          AND deleted_at IS NULL
          AND to_tsvector('english', ${sql.raw(ftsColumns)})
              @@ plainto_tsquery('english', ${query})
        ORDER BY rank DESC
        LIMIT ${limit}`,
  );

  if (ftsResults.rows.length > 0) {
    return ftsResults.rows as unknown as SearchResultRow[];
  }

  const ilikePattern = "%" + query + "%";
  const ilikeCondition = sql.join(
    ilikeColumns.map((col) => sql`${sql.raw(col)} ILIKE ${ilikePattern}`),
    sql` OR `,
  );

  const ilikeResults = await db.execute(
    sql`SELECT id,
               ${sql.raw(nameExpr)} AS name,
               ${sql.raw(subtitleColumn)} AS subtitle,
               1.0 AS rank
        FROM ${sql.raw(tableName)}
        WHERE workspace_id = ${workspaceId}
          AND deleted_at IS NULL
          AND (${ilikeCondition})
        ORDER BY ${sql.raw(ilikeColumns[0] ?? "created_at")}
        LIMIT ${limit}`,
  );

  return ilikeResults.rows as unknown as SearchResultRow[];
}

export function createSearchRepository(db: Database) {
  return {
    async searchContacts(
      workspaceId: string,
      query: string,
      limit: number,
    ): Promise<SearchResultRow[]> {
      return ftsSearchWithFallback(
        db,
        "contacts",
        "first_name || coalesce(' ' || last_name, '')",
        "email",
        "first_name || ' ' || coalesce(last_name, '') || ' ' || coalesce(email, '')",
        ["first_name", "last_name", "email"],
        workspaceId,
        query,
        limit,
      );
    },

    async searchCompanies(
      workspaceId: string,
      query: string,
      limit: number,
    ): Promise<SearchResultRow[]> {
      return ftsSearchWithFallback(
        db,
        "companies",
        "name",
        "domain",
        "name || ' ' || coalesce(domain, '')",
        ["name", "domain"],
        workspaceId,
        query,
        limit,
      );
    },

    async searchDeals(
      workspaceId: string,
      query: string,
      limit: number,
    ): Promise<SearchResultRow[]> {
      return ftsSearchWithFallback(
        db,
        "deals",
        "title",
        "value::text",
        "title",
        ["title"],
        workspaceId,
        query,
        limit,
      );
    },
  };
}

export type SearchRepository = ReturnType<typeof createSearchRepository>;
