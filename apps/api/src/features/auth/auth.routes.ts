import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { setCookie, deleteCookie } from "hono/cookie";
import type { Context } from "hono";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "@konnekt/validators";
import { requireAuth, AUTH_COOKIE_NAME } from "../../middleware/auth";
import { createAuthRepository } from "./auth.repository";
import { createAuthService } from "./auth.service";
import { createWorkspaceRepository } from "../workspaces/workspace.repository";
import { createWorkspaceService } from "../workspaces/workspace.service";
import { createDb } from "@konnekt/db";

const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

function setAuthCookie(c: Context, token: string) {
  setCookie(c, AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

function clearAuthCookie(c: Context) {
  deleteCookie(c, AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    path: "/",
  });
}

const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
});

const registerRoute = createRoute({
  method: "post",
  path: "/register",
  tags: ["Auth"],
  summary: "Register",
  request: {
    body: {
      content: {
        "application/json": { schema: registerSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({
            user: userSchema,
            token: z.string(),
            expiresAt: z.string(),
          }),
        },
      },
      description: "User registered",
    },
  },
});

const loginRoute = createRoute({
  method: "post",
  path: "/login",
  tags: ["Auth"],
  summary: "Login",
  request: {
    body: {
      content: {
        "application/json": { schema: loginSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            user: userSchema,
            token: z.string(),
            expiresAt: z.string(),
          }),
        },
      },
      description: "Login successful",
    },
  },
});

const logoutRoute = createRoute({
  method: "post",
  path: "/logout",
  tags: ["Auth"],
  summary: "Logout",
  responses: {
    200: {
      content: { "application/json": { schema: z.object({ message: z.string() }) } },
      description: "Logged out",
    },
  },
});

const forgotPasswordRoute = createRoute({
  method: "post",
  path: "/forgot-password",
  tags: ["Auth"],
  summary: "Forgot password",
  request: {
    body: {
      content: {
        "application/json": { schema: forgotPasswordSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            token: z.string().optional(),
          }),
        },
      },
      description: "Reset email sent",
    },
  },
});

const resetPasswordRoute = createRoute({
  method: "post",
  path: "/reset-password",
  tags: ["Auth"],
  summary: "Reset password",
  request: {
    body: {
      content: {
        "application/json": { schema: resetPasswordSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": { schema: z.object({ message: z.string() }) },
      },
      description: "Password reset",
    },
  },
});

const meRoute = createRoute({
  method: "get",
  path: "/me",
  tags: ["Auth"],
  summary: "Get current user profile",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            data: userSchema.extend({ avatarUrl: z.string().nullable().optional() }),
          }),
        },
      },
      description: "User profile",
    },
  },
});

const changePasswordRoute = createRoute({
  method: "post",
  path: "/change-password",
  tags: ["Auth"],
  summary: "Change password",
  request: {
    body: {
      content: {
        "application/json": { schema: changePasswordSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": { schema: z.object({ message: z.string() }) },
      },
      description: "Password changed",
    },
  },
});

export function createAuthRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const authRepo = createAuthRepository(db);
  const workspaceRepo = createWorkspaceRepository(db);
  const workspaceService = createWorkspaceService(workspaceRepo, authRepo);
  const authService = createAuthService(authRepo, workspaceService);

  const router = new OpenAPIHono();

  router.openapi(registerRoute, async (c) => {
    const body = c.req.valid("json");
    const result = await authService.register(body);
    setAuthCookie(c, result.token);
    return c.json(result, 201);
  });

  router.openapi(loginRoute, async (c) => {
    const body = c.req.valid("json");
    const result = await authService.login(body);
    setAuthCookie(c, result.token);
    return c.json(result, 200);
  });

  router.openapi(forgotPasswordRoute, async (c) => {
    const body = c.req.valid("json");
    const result = await authService.forgotPassword(body.email);
    return c.json(result, 200);
  });

  router.openapi(resetPasswordRoute, async (c) => {
    const body = c.req.valid("json");
    await authService.resetPassword(body);
    return c.json({ message: "Password reset successfully" }, 200);
  });

  const protectedRouter = new OpenAPIHono();
  protectedRouter.use("*", requireAuth);
  protectedRouter.openapi(logoutRoute, async (c) => {
    const token = c.get("sessionToken") as string | undefined;
    if (token) await authService.logout(token);
    clearAuthCookie(c);
    return c.json({ message: "Logged out" }, 200);
  });
  protectedRouter.openapi(meRoute, async (c) => {
    const user = c.get("user");
    if (process.env.NODE_ENV === "development") {
      return c.json({ data: user }, 200);
    }
    const profile = await authService.getProfile(user.id);
    return c.json({ data: profile }, 200);
  });
  protectedRouter.openapi(changePasswordRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    await authService.changePassword(user.id, body);
    return c.json({ message: "Password changed successfully" }, 200);
  });

  router.route("/", protectedRouter);
  return router;
}
