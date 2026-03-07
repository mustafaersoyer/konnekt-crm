import { or, and, lt, gt, eq, type SQL, type Column } from "drizzle-orm";

interface CursorPayload {
  v: string | number | null;
  id: string;
}

export function encodeCursor(sortValue: unknown, id: string): string {
  const v = sortValue instanceof Date ? sortValue.toISOString() : sortValue;
  return Buffer.from(JSON.stringify({ v, id })).toString("base64url");
}

export function decodeCursor(cursor: string): CursorPayload {
  try {
    return JSON.parse(Buffer.from(cursor, "base64url").toString());
  } catch {
    return { v: null, id: cursor };
  }
}

/**
 * Keyset pagination condition for composite cursor (sort column + id).
 * Ordering is always: orderFn(sortColumn), DESC(id).
 */
export function keysetCondition(
  sortColumn: Column,
  idColumn: Column,
  cursor: CursorPayload,
  sortOrder: "asc" | "desc",
  castSortValue?: (raw: string | number | null) => unknown,
): SQL {
  const v = castSortValue ? castSortValue(cursor.v) : cursor.v;
  const sortOp = sortOrder === "asc" ? gt : lt;

  return or(
    sortOp(sortColumn, v),
    and(eq(sortColumn, v), lt(idColumn, cursor.id)),
  )!;
}
