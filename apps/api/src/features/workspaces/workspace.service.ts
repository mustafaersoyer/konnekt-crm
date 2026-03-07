import type { createAuthRepository } from "../auth/auth.repository";
import { NotFoundError, ForbiddenError, ConflictError } from "../../lib/errors";
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  InviteMemberInput,
} from "@konnekt/validators";

type MemberRole = "owner" | "admin" | "member" | "viewer";

interface WorkspaceContext {
  workspaceId: string;
  userId: string;
  role: MemberRole;
}

export function createWorkspaceService(
  workspaceRepo: ReturnType<typeof import("./workspace.repository").createWorkspaceRepository>,
  authRepo: ReturnType<typeof createAuthRepository>,
) {
  return {
    async getWorkspaceContext(userId: string, workspaceId: string): Promise<WorkspaceContext | null> {
      const member = await workspaceRepo.findMemberByUserId(workspaceId, userId);
      if (!member) return null;
      return {
        workspaceId,
        userId,
        role: member.role as MemberRole,
      };
    },

    async list(userId: string) {
      return workspaceRepo.findAll(userId);
    },

    async getById(userId: string, id: string) {
      const workspace = await workspaceRepo.findById(id);
      if (!workspace) {
        throw new NotFoundError("Workspace", id);
      }

      const member = await workspaceRepo.findMemberByUserId(id, userId);
      if (!member) {
        throw new ForbiddenError("You are not a member of this workspace");
      }

      return workspace;
    },

    async create(userId: string, data: CreateWorkspaceInput) {
      return workspaceRepo.create(data, userId);
    },

    async update(ctx: WorkspaceContext, id: string, data: UpdateWorkspaceInput) {
      if (ctx.workspaceId !== id) {
        throw new ForbiddenError();
      }

      if (ctx.role !== "owner" && ctx.role !== "admin") {
        throw new ForbiddenError("Only owner or admin can update workspace");
      }

      const workspace = await workspaceRepo.findById(id);
      if (!workspace) {
        throw new NotFoundError("Workspace", id);
      }

      const updateData: { name?: string; timezone?: string; defaultCurrency?: string } = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.timezone !== undefined) updateData.timezone = data.timezone;
      if (data.currency !== undefined) updateData.defaultCurrency = data.currency;

      return workspaceRepo.update(id, updateData);
    },

    async delete(ctx: WorkspaceContext, id: string) {
      if (ctx.workspaceId !== id) {
        throw new ForbiddenError();
      }

      if (ctx.role !== "owner") {
        throw new ForbiddenError("Only owner can delete workspace");
      }

      const workspace = await workspaceRepo.findById(id);
      if (!workspace) {
        throw new NotFoundError("Workspace", id);
      }

      await workspaceRepo.delete(id);
    },

    async getMembers(ctx: WorkspaceContext, workspaceId: string) {
      if (ctx.workspaceId !== workspaceId) {
        throw new ForbiddenError();
      }
      return workspaceRepo.findMembers(workspaceId);
    },

    async inviteMember(ctx: WorkspaceContext, workspaceId: string, data: InviteMemberInput) {
      if (ctx.workspaceId !== workspaceId) {
        throw new ForbiddenError();
      }

      if (ctx.role !== "owner" && ctx.role !== "admin") {
        throw new ForbiddenError("Only owner or admin can invite members");
      }

      const user = await authRepo.findUserByEmail(data.email);
      if (!user) {
        throw new NotFoundError("User", data.email);
      }

      const existing = await workspaceRepo.findMemberByUserId(workspaceId, user.id);
      if (existing) {
        throw new ConflictError("User is already a member");
      }

      const role: MemberRole = data.role === "admin" ? "admin" : data.role === "viewer" ? "viewer" : "member";
      return workspaceRepo.addMember(workspaceId, user.id, role, ctx.userId);
    },

    async updateMemberRole(ctx: WorkspaceContext, workspaceId: string, userId: string, role: MemberRole) {
      if (ctx.workspaceId !== workspaceId) {
        throw new ForbiddenError();
      }

      if (ctx.role !== "owner" && ctx.role !== "admin") {
        throw new ForbiddenError("Only owner or admin can update member roles");
      }

      const targetMember = await workspaceRepo.findMemberByUserId(workspaceId, userId);
      if (!targetMember) {
        throw new NotFoundError("Member", userId);
      }

      if (targetMember.role === "owner") {
        throw new ForbiddenError("Cannot change owner role");
      }

      if (role === "owner") {
        throw new ForbiddenError("Cannot assign owner role");
      }

      return workspaceRepo.updateMemberRole(workspaceId, userId, role);
    },

    async removeMember(ctx: WorkspaceContext, workspaceId: string, userId: string) {
      if (ctx.workspaceId !== workspaceId) {
        throw new ForbiddenError();
      }

      if (ctx.role !== "owner" && ctx.role !== "admin") {
        throw new ForbiddenError("Only owner or admin can remove members");
      }

      const targetMember = await workspaceRepo.findMemberByUserId(workspaceId, userId);
      if (!targetMember) {
        throw new NotFoundError("Member", userId);
      }

      if (targetMember.role === "owner") {
        throw new ForbiddenError("Cannot remove workspace owner");
      }

      if (userId === ctx.userId && ctx.role === "owner") {
        throw new ForbiddenError("Owner cannot remove themselves");
      }

      await workspaceRepo.removeMember(workspaceId, userId);
    },
  };
}
