import type { Context, MiddlewareHandler } from "hono";
import { UnauthorizedError } from "../lib/errors";
import type { WorkspaceContext } from "@relate/types";

declare module "hono" {
  interface ContextVariableMap {
    workspace: WorkspaceContext;
  }
}

const DEV_WORKSPACE_ID = "00000000-0000-0000-0000-000000000010";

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

  // TODO: Verify user belongs to workspace and fetch role from workspace_members
  const ctx: WorkspaceContext = {
    workspaceId,
    userId: user.id,
    role: "member",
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
