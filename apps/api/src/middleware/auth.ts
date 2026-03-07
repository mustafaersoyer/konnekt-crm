import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { ForbiddenError, UnauthorizedError } from "../lib/errors";
import type { UserRole } from "@konnekt/types";
import { API_KEY_PREFIX } from "@konnekt/config";
import { createDb } from "@konnekt/db";
import { createAuthRepository } from "../features/auth/auth.repository";
import { createApiKeyRepository } from "../features/api-keys/api-key.repository";
import { createApiKeyService } from "../features/api-keys/api-key.service";

export const AUTH_COOKIE_NAME = "konnekt_session";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

declare module "hono" {
  interface ContextVariableMap {
    user: AuthUser;
    requestId: string;
    sessionToken: string;
  }
}

const DEV_USER: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "dev@konnekt.dev",
  name: "Dev User",
};

let authRepo: ReturnType<typeof createAuthRepository> | null = null;
let apiKeyService: ReturnType<typeof createApiKeyService> | null = null;

function getAuthRepo() {
  if (!authRepo) {
    const db = createDb(process.env.DATABASE_URL ?? "");
    authRepo = createAuthRepository(db);
  }
  return authRepo;
}

function getApiKeyService() {
  if (!apiKeyService) {
    const db = createDb(process.env.DATABASE_URL ?? "");
    const apiKeyRepo = createApiKeyRepository(db);
    apiKeyService = createApiKeyService(apiKeyRepo);
  }
  return apiKeyService;
}

export const requireAuth: MiddlewareHandler = async (c, next) => {
  if (process.env.NODE_ENV === "development") {
    c.set("user", DEV_USER);
    return next();
  }

  const apiKey = c.req.header("x-api-key");
  if (apiKey?.startsWith(API_KEY_PREFIX)) {
    const validation = await getApiKeyService().validateKey(apiKey);
    if (!validation) {
      throw new UnauthorizedError("Invalid API key");
    }
    c.set("user", {
      id: "api-key-user",
      email: "api@konnekt.dev",
      name: "API Key",
    });
    if (!c.req.header("x-workspace-id")) {
      c.req.raw.headers.set("x-workspace-id", validation.workspaceId);
    }
    return next();
  }

  const authHeader = c.req.header("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : getCookie(c, AUTH_COOKIE_NAME);

  if (!token) {
    throw new UnauthorizedError("Missing or invalid authorization");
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
  c.set("sessionToken", token);
  return next();
};

export function requireRole(...roles: UserRole[]): MiddlewareHandler {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) {
      throw new UnauthorizedError();
    }

    const workspace = c.get("workspace");
    if (!workspace) {
      throw new UnauthorizedError("Workspace context required for role check");
    }

    if (!roles.includes(workspace.role)) {
      throw new ForbiddenError(
        `This action requires one of the following roles: ${roles.join(", ")}`,
      );
    }

    await next();
  };
}
