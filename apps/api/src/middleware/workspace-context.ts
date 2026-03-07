import type { Context, MiddlewareHandler } from "hono";
import { and, eq } from "drizzle-orm";
import { ForbiddenError, UnauthorizedError } from "../lib/errors";
import type { WorkspaceContext } from "@konnekt/types";
import { createDb, workspaceMembers } from "@konnekt/db";

declare module "hono" {
  interface ContextVariableMap {
    workspace: WorkspaceContext;
  }
}

const DEV_WORKSPACE_ID = "00000000-0000-0000-0000-000000000010";

let cachedDb: ReturnType<typeof createDb> | null = null;
function getDb() {
  if (!cachedDb) {
    cachedDb = createDb(process.env.DATABASE_URL ?? "");
  }
  return cachedDb;
}

export const workspaceContext: MiddlewareHandler = async (c, next) => {
  const user = c.get("user");
  if (!user) {
    throw new UnauthorizedError();
  }

  let workspaceId = c.req.header("x-workspace-id");

  if (!workspaceId && process.env.NODE_ENV === "development") {
    workspaceId = DEV_WORKSPACE_ID;
  }

  if (!workspaceId) {
    throw new UnauthorizedError("Missing x-workspace-id header");
  }

  if (user.id === "api-key-user") {
    const ctx: WorkspaceContext = {
      workspaceId,
      userId: user.id,
      role: "admin",
    };
    c.set("workspace", ctx);
    return next();
  }

  if (process.env.NODE_ENV === "development") {
    const ctx: WorkspaceContext = {
      workspaceId,
      userId: user.id,
      role: "owner",
    };
    c.set("workspace", ctx);
    return next();
  }

  const db = getDb();
  const [membership] = await db
    .select({ role: workspaceMembers.role })
    .from(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.userId, user.id),
      ),
    )
    .limit(1);

  if (!membership) {
    throw new ForbiddenError("You are not a member of this workspace");
  }

  const ctx: WorkspaceContext = {
    workspaceId,
    userId: user.id,
    role: membership.role,
  };

  c.set("workspace", ctx);
  await next();
};

export function getWorkspaceContext(c: Context): WorkspaceContext {
  const ctx = c.get("workspace");
  if (!ctx) {
    throw new UnauthorizedError("Workspace context not available");
  }
  return ctx;
}
