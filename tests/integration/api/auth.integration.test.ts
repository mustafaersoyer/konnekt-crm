import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.NODE_ENV = "development";

const USER_ID = "00000000-0000-0000-0000-000000000099";
const now = new Date("2025-01-01T00:00:00Z");

const mockUser = {
  id: USER_ID,
  email: "test@example.com",
  name: "Test User",
  passwordHash: "",
  avatarUrl: null,
  createdAt: now,
  updatedAt: now,
};

const { mockAuthRepo, mockWorkspaceRepo } = vi.hoisted(() => ({
  mockAuthRepo: {
    findUserByEmail: vi.fn(),
    findUserById: vi.fn(),
    createUser: vi.fn(),
    updatePassword: vi.fn(),
    createSession: vi.fn(),
    findSessionByToken: vi.fn(),
    deleteSession: vi.fn(),
    deleteAllSessions: vi.fn(),
  },
  mockWorkspaceRepo: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    addMember: vi.fn(),
    findMember: vi.fn(),
    findMembers: vi.fn(),
  },
}));

vi.mock("@konnekt/db", () => ({
  createDb: vi.fn(() => ({})),
  users: {},
  sessions: {},
  workspaces: {},
  workspaceMembers: {},
}));

vi.mock("../../../apps/api/src/features/auth/auth.repository", () => ({
  createAuthRepository: vi.fn(() => mockAuthRepo),
}));

vi.mock("../../../apps/api/src/features/workspaces/workspace.repository", () => ({
  createWorkspaceRepository: vi.fn(() => mockWorkspaceRepo),
}));

import { createAuthRouter } from "../../../apps/api/src/features/auth/auth.routes";
import { handleError } from "../../../apps/api/src/middleware/error-handler";

const router = createAuthRouter("");
router.onError(handleError);

function json(data: unknown) {
  return {
    method: "POST" as const,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

describe("Auth API Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockAuthRepo.findUserByEmail.mockResolvedValue(null);
    mockAuthRepo.findUserById.mockResolvedValue(mockUser);
    mockAuthRepo.createUser.mockResolvedValue(mockUser);
    mockAuthRepo.createSession.mockResolvedValue({
      id: "session-1",
      userId: USER_ID,
      sessionToken: "test-token",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    mockAuthRepo.findSessionByToken.mockResolvedValue({
      id: "session-1",
      userId: USER_ID,
      sessionToken: "test-token",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    mockAuthRepo.deleteSession.mockResolvedValue(undefined);

    mockWorkspaceRepo.create.mockResolvedValue({ id: "ws-new", name: "Test Workspace" });
    mockWorkspaceRepo.addMember.mockResolvedValue(undefined);
  });

  describe("POST /register", () => {
    it("creates user and returns 201 with token", async () => {
      const payload = {
        name: "New User",
        email: "new@example.com",
        password: "securePassword123",
      };

      const res = await router.request("/register", json(payload));
      expect(res.status).toBe(201);

      const body = await res.json();
      expect(body).toHaveProperty("user");
      expect(body).toHaveProperty("token");
      expect(body).toHaveProperty("expiresAt");
      expect(body.user.email).toBe("test@example.com");
    });

    it("returns 409 when email already registered", async () => {
      mockAuthRepo.findUserByEmail.mockResolvedValue(mockUser);

      const payload = {
        name: "Duplicate User",
        email: "test@example.com",
        password: "securePassword123",
      };

      const res = await router.request("/register", json(payload));
      expect(res.status).toBe(409);

      const body = await res.json();
      expect(body.type).toBe("conflict");
    });

    it("returns validation error for invalid email", async () => {
      const payload = {
        name: "Bad Email",
        email: "not-an-email",
        password: "securePassword123",
      };

      const res = await router.request("/register", json(payload));
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });

    it("returns validation error for short password", async () => {
      const payload = {
        name: "Short Pass",
        email: "short@example.com",
        password: "123",
      };

      const res = await router.request("/register", json(payload));
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });
  });

  describe("POST /login", () => {
    it("returns 200 with token on valid credentials", async () => {
      const { scryptSync, randomBytes } = await import("crypto");
      const salt = randomBytes(16).toString("hex");
      const hash = scryptSync("validPassword123", salt, 64).toString("hex");
      const storedHash = `${salt}:${hash}`;

      mockAuthRepo.findUserByEmail.mockResolvedValue({
        ...mockUser,
        passwordHash: storedHash,
      });

      const payload = {
        email: "test@example.com",
        password: "validPassword123",
      };

      const res = await router.request("/login", json(payload));
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body).toHaveProperty("token");
      expect(body).toHaveProperty("user");
      expect(body.user.email).toBe("test@example.com");
    });

    it("returns 401 for non-existent user", async () => {
      mockAuthRepo.findUserByEmail.mockResolvedValue(null);

      const payload = {
        email: "nobody@example.com",
        password: "somePassword123",
      };

      const res = await router.request("/login", json(payload));
      expect(res.status).toBe(401);

      const body = await res.json();
      expect(body.type).toBe("unauthorized");
    });

    it("returns 401 for wrong password", async () => {
      const validFormatHash = "a".repeat(32) + ":" + "b".repeat(128);
      mockAuthRepo.findUserByEmail.mockResolvedValue({
        ...mockUser,
        passwordHash: validFormatHash,
      });

      const payload = {
        email: "test@example.com",
        password: "wrongPassword123",
      };

      const res = await router.request("/login", json(payload));
      expect(res.status).toBe(401);
    });
  });

  describe("POST /forgot-password", () => {
    it("returns 200 with message (always succeeds for security)", async () => {
      const res = await router.request("/forgot-password", json({
        email: "test@example.com",
      }));
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body).toHaveProperty("message");
    });

    it("returns 200 even for non-existent email", async () => {
      mockAuthRepo.findUserByEmail.mockResolvedValue(null);

      const res = await router.request("/forgot-password", json({
        email: "nobody@example.com",
      }));
      expect(res.status).toBe(200);
    });
  });

  describe("POST /reset-password", () => {
    it("resets password with valid token", async () => {
      mockAuthRepo.updatePassword.mockResolvedValue(mockUser);

      const res = await router.request("/reset-password", json({
        token: "valid-reset-token",
        password: "newSecurePassword123",
      }));
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.message).toContain("reset");
    });

    it("returns 401 for expired token", async () => {
      mockAuthRepo.findSessionByToken.mockResolvedValue({
        id: "session-1",
        userId: USER_ID,
        sessionToken: "expired-token",
        expiresAt: new Date("2020-01-01"),
      });

      const res = await router.request("/reset-password", json({
        token: "expired-token",
        password: "newSecurePassword123",
      }));
      expect(res.status).toBe(401);
    });
  });
});
