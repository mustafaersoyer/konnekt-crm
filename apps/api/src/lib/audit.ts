import type { Context } from "hono";
import { createDb, auditLogs } from "@konnekt/db";
import type { WorkspaceContext, EntityType } from "@konnekt/types";
import { logger } from "./logger";

type AuditAction = "created" | "updated" | "deleted" | "batch_deleted" | "batch_updated";

interface AuditEntry {
  ctx: WorkspaceContext;
  action: AuditAction;
  entityType: EntityType;
  entityId?: string;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
}

let cachedDb: ReturnType<typeof createDb> | null = null;
function getDb() {
  if (!cachedDb) {
    cachedDb = createDb(process.env.DATABASE_URL ?? "");
  }
  return cachedDb;
}

export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  try {
    const db = getDb();
    await db.insert(auditLogs).values({
      workspaceId: entry.ctx.workspaceId,
      userId: entry.ctx.userId,
      action: `${entry.entityType}.${entry.action}`,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      oldValues: entry.oldValues ?? null,
      newValues: entry.newValues ?? null,
      ipAddress: entry.ipAddress ?? null,
      userAgent: entry.userAgent ?? null,
    });
  } catch (err) {
    logger.error({ err, entry }, "Failed to write audit log");
  }
}

export function extractRequestMeta(c: Context): { ipAddress: string; userAgent: string } {
  const ipAddress =
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    c.req.header("x-real-ip") ??
    "unknown";
  const userAgent = c.req.header("user-agent") ?? "unknown";
  return { ipAddress, userAgent };
}
