import { describe, it, expect, vi, beforeEach } from "vitest";
import { createAuthService } from "./auth.service";
import { createAuthRepository } from "./auth.repository";
import { ConflictError, UnauthorizedError } from "../../lib/errors";

function createMockAuthRepo() {
  return {
    findUserByEmail: vi.fn(),
    findUserById: vi.fn(),
    createUser: vi.fn(),
    updatePassword: vi.fn(),
    createSession: vi.fn(),
    findSessionByToken: vi.fn(),
    deleteSession: vi.fn(),
    deleteAllSessions: vi.fn(),
  };
}

function createMockWorkspaceService() {
  return {
    create: vi.fn().mockResolvedValue({ id: "ws-1" }),
  };
}

describe("AuthService", () => {
  let authRepo: ReturnType<typeof createMockAuthRepo>;
  let workspaceService: ReturnType<typeof createMockWorkspaceService>;
  let service: ReturnType<typeof createAuthService>;

  beforeEach(() => {
    vi.clearAllMocks();
    authRepo = createMockAuthRepo();
    workspaceService = createMockWorkspaceService();
    service = createAuthService(authRepo as any, workspaceService);
  });

  describe("register", () => {
    it("creates user and workspace on success", async () => {
      const data = { name: "John", email: "john@test.com", password: "password123" };
      const user = { id: "u-1", name: data.name, email: data.email, passwordHash: "hash" };
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(null);
      vi.mocked(authRepo.createUser).mockResolvedValue(user as any);
      vi.mocked(authRepo.createSession).mockResolvedValue({} as any);

      const result = await service.register(data);

      expect(authRepo.findUserByEmail).toHaveBeenCalledWith(data.email);
      expect(authRepo.createUser).toHaveBeenCalled();
      expect(workspaceService.create).toHaveBeenCalledWith("u-1", {
        name: "John's Workspace",
      });
      expect(authRepo.createSession).toHaveBeenCalled();
      expect(result.user).toEqual({ id: "u-1", email: data.email, name: data.name });
      expect(result.token).toBeDefined();
    });

    it("throws ConflictError on duplicate email", async () => {
      const data = { name: "John", email: "john@test.com", password: "password123" };
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue({ id: "u-1" } as any);

      await expect(service.register(data)).rejects.toThrow(ConflictError);
      await expect(service.register(data)).rejects.toThrow(/already registered/);
      expect(authRepo.createUser).not.toHaveBeenCalled();
    });
  });

  describe("login", () => {
    it("returns user and token on success", async () => {
      const { scryptSync, randomBytes } = await import("crypto");
      const data = { email: "john@test.com", password: "password123" };
      const salt = randomBytes(16).toString("hex");
      const hash = scryptSync(data.password, salt, 64).toString("hex");
      const user = {
        id: "u-1",
        email: data.email,
        name: "John",
        passwordHash: `${salt}:${hash}`,
      };
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(user as any);
      vi.mocked(authRepo.createSession).mockResolvedValue({} as any);

      const result = await service.login(data);

      expect(authRepo.findUserByEmail).toHaveBeenCalledWith(data.email);
      expect(authRepo.createSession).toHaveBeenCalled();
      expect(result.user).toEqual({ id: "u-1", email: data.email, name: "John" });
      expect(result.token).toBeDefined();
    });

    it("throws UnauthorizedError when user not found", async () => {
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(null);

      await expect(
        service.login({ email: "none@test.com", password: "pass" }),
      ).rejects.toThrow(UnauthorizedError);
      expect(authRepo.createSession).not.toHaveBeenCalled();
    });

    it("throws UnauthorizedError on wrong password", async () => {
      const user = {
        id: "u-1",
        email: "john@test.com",
        name: "John",
        passwordHash: "00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      };
      vi.mocked(authRepo.findUserByEmail).mockResolvedValue(user as any);

      await expect(
        service.login({ email: "john@test.com", password: "wrongpassword" }),
      ).rejects.toThrow(UnauthorizedError);
      expect(authRepo.createSession).not.toHaveBeenCalled();
    });
  });

  describe("changePassword", () => {
    it("updates password on success", async () => {
      const { scryptSync, randomBytes } = await import("crypto");
      const salt = randomBytes(16).toString("hex");
      const hash = scryptSync("oldpass", salt, 64).toString("hex");
      const user = {
        id: "u-1",
        email: "john@test.com",
        name: "John",
        passwordHash: `${salt}:${hash}`,
      };
      vi.mocked(authRepo.findUserById).mockResolvedValue(user as any);
      vi.mocked(authRepo.updatePassword).mockResolvedValue(user as any);

      await service.changePassword("u-1", {
        currentPassword: "oldpass",
        newPassword: "newpass123",
      });

      expect(authRepo.updatePassword).toHaveBeenCalled();
    });

    it("throws UnauthorizedError on wrong current password", async () => {
      const validHash =
        "00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
      const user = {
        id: "u-1",
        email: "john@test.com",
        name: "John",
        passwordHash: validHash,
      };
      vi.mocked(authRepo.findUserById).mockResolvedValue(user as any);

      await expect(
        service.changePassword("u-1", {
          currentPassword: "wrong",
          newPassword: "newpass123",
        }),
      ).rejects.toThrow(UnauthorizedError);
      expect(authRepo.updatePassword).not.toHaveBeenCalled();
    });
  });
});
