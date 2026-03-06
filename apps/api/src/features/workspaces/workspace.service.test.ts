import { describe, it, expect, vi, beforeEach } from "vitest";
import { createWorkspaceService } from "./workspace.service";
import { NotFoundError, ForbiddenError, ConflictError } from "../../lib/errors";

function createMockWorkspaceRepo() {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findMembers: vi.fn(),
    addMember: vi.fn(),
    updateMemberRole: vi.fn(),
    removeMember: vi.fn(),
    findMemberByUserId: vi.fn(),
  };
}

function createMockAuthRepo() {
  return {
    findUserByEmail: vi.fn(),
  };
}

const ownerCtx = {
  workspaceId: "ws-1",
  userId: "user-1",
  role: "owner" as const,
};

const adminCtx = {
  workspaceId: "ws-1",
  userId: "user-2",
  role: "admin" as const,
};

const memberCtx = {
  workspaceId: "ws-1",
  userId: "user-3",
  role: "member" as const,
};

describe("WorkspaceService", () => {
  let workspaceRepo: ReturnType<typeof createMockWorkspaceRepo>;
  let authRepo: ReturnType<typeof createMockAuthRepo>;
  let service: ReturnType<typeof createWorkspaceService>;

  beforeEach(() => {
    vi.clearAllMocks();
    workspaceRepo = createMockWorkspaceRepo();
    authRepo = createMockAuthRepo();
    service = createWorkspaceService(workspaceRepo as any, authRepo as any);
  });

  describe("create", () => {
    it("creates workspace and adds owner", async () => {
      const workspace = {
        id: "ws-1",
        name: "Test",
        slug: "test",
        createdBy: "user-1",
      };
      vi.mocked(workspaceRepo.create).mockResolvedValue(workspace as any);

      const result = await service.create("user-1", { name: "Test" });

      expect(workspaceRepo.create).toHaveBeenCalledWith({ name: "Test" }, "user-1");
      expect(result).toEqual(workspace);
    });
  });

  describe("update", () => {
    it("updates workspace when owner", async () => {
      const updated = { id: "ws-1", name: "Updated", slug: "test" };
      vi.mocked(workspaceRepo.findById).mockResolvedValue({ id: "ws-1" } as any);
      vi.mocked(workspaceRepo.update).mockResolvedValue(updated as any);

      const result = await service.update(ownerCtx, "ws-1", { name: "Updated" });

      expect(workspaceRepo.update).toHaveBeenCalledWith("ws-1", { name: "Updated" });
      expect(result).toEqual(updated);
    });

    it("throws ForbiddenError when member (not admin)", async () => {
      await expect(
        service.update(memberCtx, "ws-1", { name: "Updated" }),
      ).rejects.toThrow(ForbiddenError);
      expect(workspaceRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("deletes workspace when owner", async () => {
      vi.mocked(workspaceRepo.findById).mockResolvedValue({ id: "ws-1" } as any);

      await service.delete(ownerCtx, "ws-1");

      expect(workspaceRepo.delete).toHaveBeenCalledWith("ws-1");
    });

    it("throws ForbiddenError when admin (not owner)", async () => {
      await expect(service.delete(adminCtx, "ws-1")).rejects.toThrow(ForbiddenError);
      expect(workspaceRepo.delete).not.toHaveBeenCalled();
    });
  });

  describe("inviteMember", () => {
    it("adds member when owner", async () => {
      const invitedUser = { id: "user-4", email: "new@test.com" };
      const newMember = { id: "wm-1", userId: "user-4", role: "member" };
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(invitedUser as any);
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue(null);
      vi.mocked(workspaceRepo.addMember).mockResolvedValue(newMember as any);

      const result = await service.inviteMember(ownerCtx, "ws-1", {
        email: "new@test.com",
        role: "member",
      });

      expect(authRepo.findUserByEmail).toHaveBeenCalledWith("new@test.com");
      expect(workspaceRepo.addMember).toHaveBeenCalledWith("ws-1", "user-4", "member", "user-1");
      expect(result).toEqual(newMember);
    });

    it("throws NotFoundError when user not found", async () => {
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(null);

      await expect(
        service.inviteMember(ownerCtx, "ws-1", { email: "none@test.com", role: "member" }),
      ).rejects.toThrow(NotFoundError);
      expect(workspaceRepo.addMember).not.toHaveBeenCalled();
    });

    it("throws ConflictError when user already member", async () => {
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue({ id: "user-4" } as any);
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue({ id: "wm-1" } as any);

      await expect(
        service.inviteMember(ownerCtx, "ws-1", { email: "existing@test.com", role: "member" }),
      ).rejects.toThrow(ConflictError);
      expect(workspaceRepo.addMember).not.toHaveBeenCalled();
    });
  });

  describe("removeMember", () => {
    it("removes member when owner", async () => {
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue({ role: "member" } as any);

      await service.removeMember(ownerCtx, "ws-1", "user-4");

      expect(workspaceRepo.removeMember).toHaveBeenCalledWith("ws-1", "user-4");
    });

    it("throws ForbiddenError when trying to remove owner", async () => {
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue({ role: "owner" } as any);

      await expect(
        service.removeMember(ownerCtx, "ws-1", "user-1"),
      ).rejects.toThrow(ForbiddenError);
      expect(workspaceRepo.removeMember).not.toHaveBeenCalled();
    });
  });

  describe("updateMemberRole", () => {
    it("updates role when owner", async () => {
      const updated = { id: "wm-1", userId: "user-4", role: "admin" };
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue({ role: "member" } as any);
      vi.mocked(workspaceRepo.updateMemberRole).mockResolvedValue(updated as any);

      const result = await service.updateMemberRole(ownerCtx, "ws-1", "user-4", "admin");

      expect(workspaceRepo.updateMemberRole).toHaveBeenCalledWith("ws-1", "user-4", "admin");
      expect(result).toEqual(updated);
    });

    it("throws ForbiddenError when target is owner", async () => {
      vi.mocked(workspaceRepo.findMemberByUserId).mockResolvedValue({ role: "owner" } as any);

      await expect(
        service.updateMemberRole(ownerCtx, "ws-1", "user-1", "admin"),
      ).rejects.toThrow(ForbiddenError);
      expect(workspaceRepo.updateMemberRole).not.toHaveBeenCalled();
    });
  });
});
