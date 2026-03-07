import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
  inviteMemberSchema,
} from "@konnekt/validators";
import { requireAuth } from "../../middleware/auth";
import { ForbiddenError } from "../../lib/errors";
import { createWorkspaceRepository } from "./workspace.repository";
import { createWorkspaceService } from "./workspace.service";
import { createAuthRepository } from "../auth/auth.repository";
import { createDb } from "@konnekt/db";

const idParamSchema = z.object({ id: z.string().uuid() });
const memberIdParamSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
});

const workspaceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  logoUrl: z.string().nullable(),
  timezone: z.string(),
  defaultCurrency: z.string(),
  createdBy: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const memberSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(["owner", "admin", "member", "viewer"]),
  invitedBy: z.string().uuid().nullable(),
  joinedAt: z.string(),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(["admin", "member", "viewer"]),
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Workspaces"],
  summary: "List workspaces",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: z.array(workspaceSchema) }),
        },
      },
      description: "List of workspaces",
    },
  },
});

const createRouteDef = createRoute({
  method: "post",
  path: "/",
  tags: ["Workspaces"],
  summary: "Create workspace",
  request: {
    body: {
      content: {
        "application/json": { schema: createWorkspaceSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: workspaceSchema }),
        },
      },
      description: "Workspace created",
    },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Workspaces"],
  summary: "Get workspace",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: workspaceSchema }),
        },
      },
      description: "Workspace details",
    },
  },
});

const updateRoute = createRoute({
  method: "patch",
  path: "/{id}",
  tags: ["Workspaces"],
  summary: "Update workspace",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: updateWorkspaceSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: workspaceSchema }),
        },
      },
      description: "Workspace updated",
    },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Workspaces"],
  summary: "Delete workspace",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": { schema: z.object({ message: z.string() }) },
      },
      description: "Workspace deleted",
    },
  },
});

const listMembersRoute = createRoute({
  method: "get",
  path: "/{id}/members",
  tags: ["Workspaces"],
  summary: "List members",
  request: { params: idParamSchema },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: z.array(memberSchema) }),
        },
      },
      description: "List of members",
    },
  },
});

const inviteMemberRoute = createRoute({
  method: "post",
  path: "/{id}/members",
  tags: ["Workspaces"],
  summary: "Invite member",
  request: {
    params: idParamSchema,
    body: {
      content: {
        "application/json": { schema: inviteMemberSchema },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({ data: memberSchema }),
        },
      },
      description: "Member invited",
    },
  },
});

const updateMemberRoleRoute = createRoute({
  method: "patch",
  path: "/{id}/members/{userId}",
  tags: ["Workspaces"],
  summary: "Update member role",
  request: {
    params: memberIdParamSchema,
    body: {
      content: {
        "application/json": { schema: updateMemberRoleSchema },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({ data: memberSchema }),
        },
      },
      description: "Member role updated",
    },
  },
});

const removeMemberRoute = createRoute({
  method: "delete",
  path: "/{id}/members/{userId}",
  tags: ["Workspaces"],
  summary: "Remove member",
  request: { params: memberIdParamSchema },
  responses: {
    200: {
      content: {
        "application/json": { schema: z.object({ message: z.string() }) },
      },
      description: "Member removed",
    },
  },
});

function serializeWorkspace(
  w: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    timezone: string;
    defaultCurrency: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
  },
) {
  return {
    id: w.id,
    name: w.name,
    slug: w.slug,
    logoUrl: w.logoUrl,
    timezone: w.timezone,
    defaultCurrency: w.defaultCurrency,
    createdBy: w.createdBy,
    createdAt: w.createdAt.toISOString(),
    updatedAt: w.updatedAt.toISOString(),
  };
}

type MemberRole = "owner" | "admin" | "member" | "viewer";

function serializeMember(
  m: {
    id: string;
    workspaceId: string;
    userId: string;
    role: string;
    invitedBy: string | null;
    joinedAt: Date;
  },
) {
  return {
    id: m.id,
    workspaceId: m.workspaceId,
    userId: m.userId,
    role: m.role as MemberRole,
    invitedBy: m.invitedBy,
    joinedAt: m.joinedAt.toISOString(),
  };
}

export function createWorkspaceRouter(databaseUrl: string) {
  const db = createDb(databaseUrl);
  const authRepo = createAuthRepository(db);
  const workspaceRepo = createWorkspaceRepository(db);
  const workspaceService = createWorkspaceService(workspaceRepo, authRepo);

  const router = new OpenAPIHono();

  router.use("*", requireAuth);

  router.openapi(listRoute, async (c) => {
    const user = c.get("user");
    const workspaces = await workspaceService.list(user.id);
    return c.json({
      data: workspaces.map((w) => serializeWorkspace(w)),
    }, 200);
  });

  router.openapi(createRouteDef, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    const workspace = await workspaceService.create(user.id, body);
    return c.json(
      { data: serializeWorkspace(workspace) },
      201,
    );
  });

  router.openapi(getRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const workspace = await workspaceService.getById(user.id, id);
    return c.json(
      { data: serializeWorkspace(workspace) },
      200,
    );
  });

  router.openapi(updateRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    const result = await workspaceService.update(ctx, id, body);
    if (!result) throw new ForbiddenError("Update failed");
    return c.json(
      { data: serializeWorkspace(result) },
      200,
    );
  });

  router.openapi(deleteRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    await workspaceService.delete(ctx, id);
    return c.json({ message: "Workspace deleted" }, 200);
  });

  router.openapi(listMembersRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    const members = await workspaceService.getMembers(ctx, id);
    return c.json({
      data: members.map((m) => serializeMember(m)),
    }, 200);
  });

  router.openapi(inviteMemberRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    const member = await workspaceService.inviteMember(ctx, id, body);
    return c.json(
      { data: serializeMember(member) },
      201,
    );
  });

  router.openapi(updateMemberRoleRoute, async (c) => {
    const user = c.get("user");
    const { id, userId } = c.req.valid("param");
    const body = c.req.valid("json");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    const member = await workspaceService.updateMemberRole(ctx, id, userId, body.role);
    if (!member) throw new ForbiddenError("Update failed");
    return c.json(
      { data: serializeMember(member) },
      200,
    );
  });

  router.openapi(removeMemberRoute, async (c) => {
    const user = c.get("user");
    const { id, userId } = c.req.valid("param");

    const ctx = await workspaceService.getWorkspaceContext(user.id, id);
    if (!ctx) throw new ForbiddenError("Not a member");

    await workspaceService.removeMember(ctx, id, userId);
    return c.json({ message: "Member removed" }, 200);
  });

  return router;
}
