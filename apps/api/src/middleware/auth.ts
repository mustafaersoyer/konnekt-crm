import type { MiddlewareHandler } from "hono";
import { UnauthorizedError } from "../lib/errors";
import type { UserRole } from "@relate/types";
import { createDb } from "@relate/db";
import { createAuthRepository } from "../features/auth/auth.repository";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

declare module "hono" {
  interface ContextVariableMap {
    user: AuthUser;
    requestId: string;
  }
}

const DEV_USER: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@relate.dev",
  name: "Dev User",
};

let authRepo: ReturnType<typeof createAuthRepository> | null = null;

function getAuthRepo() {
  if (!authRepo) {
    const db = createDb(process.env.DATABASE_URL ?? "");
    authRepo = createAuthRepository(db);
  }
  return authRepo;
}

export const requireAuth: MiddlewareHandler = async (c, next) => {
  if (process.env.NODE_ENV === "development") {
    c.set("user", DEV_USER);
    return next();
  }

  const apiKey = c.req.header("x-api-key");
  if (apiKey?.startsWith("rlt_")) {
    c.set("user", { id: "api-key", email: "api@relate.dev", name: "API Key" });
    return next();
  }

  const authHeader = c.req.header("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing or invalid authorization header");
  }

  const token = authHeader.slice(7);
  if (!token) {
    throw new UnauthorizedError("Missing token");
  }

  const session = await getAuthRepo().findSessionByToken(token);
  if (!session || session.expiresAt < new Date()) {
    throw new UnauthorizedError("Invalid or expired session");
  }

  const user = await getAuthRepo().findUserById(session.userId);
  if (!user) {
    throw new UnauthorizedError("User not found");
  }

  c.set("user", { id: user.id, email: user.email, name: user.name });
  return next();
};

export function requireRole(...roles: UserRole[]): MiddlewareHandler {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) {
      throw new UnauthorizedError();
    }

    // TODO: Look up user's role in the workspace and check against allowed roles
    await next();
  };
}
