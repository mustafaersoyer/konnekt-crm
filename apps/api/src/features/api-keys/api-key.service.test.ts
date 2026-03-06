import { describe, it, expect, vi, beforeEach } from "vitest";
import { createApiKeyService } from "./api-key.service";
import type { ApiKeyRepository } from "./api-key.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): ApiKeyRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByKeyHash: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };

describe("ApiKeyService", () => {
  let repo: ApiKeyRepository;
  let service: ReturnType<typeof createApiKeyService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createApiKeyService(repo);
  });

  describe("list", () => {
    it("returns API keys with masked key", async () => {
      const keys = [
        {
          id: "key-1",
          name: "My Key",
          keyPrefix: "abc1",
          createdAt: new Date(),
        },
      ] as any;
      vi.mocked(repo.findAll).mockResolvedValue(keys);

      const out = await service.list(ctx);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId);
      expect(out[0]?.keyMasked).toBe("rlt_****abc1");
    });
  });

  describe("getById", () => {
    it("returns API key when found", async () => {
      const key = { id: "key-1", name: "My Key", keyPrefix: "xyz9" } as any;
      vi.mocked(repo.findById).mockResolvedValue(key);

      const out = await service.getById(ctx, "key-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "key-1");
      expect(out.keyMasked).toBe("rlt_****xyz9");
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "key-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "key-1")).rejects.toThrow(
        /API key with id 'key-1' not found/,
      );
    });
  });

  describe("create", () => {
    it("creates API key and returns full key once", async () => {
      const data = { name: "My Key" };
      const created = {
        id: "key-1",
        name: "My Key",
        keyHash: "hash",
        keyPrefix: "abc1",
        createdAt: new Date(),
      } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(
        ctx.workspaceId,
        ctx.userId,
        data,
        expect.any(String),
        expect.any(String),
      );
      expect(out.key).toBeDefined();
      expect(out.key).toMatch(/^rlt_/);
      expect(out.keyMasked).toMatch(/^rlt_\*\*\*\*/);
    });
  });

  describe("revoke", () => {
    it("revokes API key successfully", async () => {
      const key = { id: "key-1", name: "My Key" } as any;
      const deleted = { id: "key-1" } as any;
      vi.mocked(repo.findById).mockResolvedValue(key);
      vi.mocked(repo.delete).mockResolvedValue(deleted);

      const out = await service.revoke(ctx, "key-1");

      expect(repo.delete).toHaveBeenCalledWith(ctx.workspaceId, "key-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when key not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.revoke(ctx, "key-1")).rejects.toThrow(NotFoundError);
      expect(repo.delete).not.toHaveBeenCalled();
    });
  });

  describe("validateKey", () => {
    it("returns null for invalid key format", async () => {
      const out = await service.validateKey("invalid_key");
      expect(out).toBeNull();
      expect(repo.findByKeyHash).not.toHaveBeenCalled();
    });

    it("returns null when key hash not found", async () => {
      vi.mocked(repo.findByKeyHash).mockResolvedValue(null);

      const out = await service.validateKey("rlt_abc123xyz");

      expect(repo.findByKeyHash).toHaveBeenCalled();
      expect(out).toBeNull();
    });

    it("returns workspace and user when key valid", async () => {
      const record = {
        workspaceId: "ws-1",
        createdBy: "user-1",
      } as any;
      vi.mocked(repo.findByKeyHash).mockResolvedValue(record);

      const out = await service.validateKey("rlt_validkey123");

      expect(out).toEqual({ workspaceId: "ws-1", userId: "user-1" });
    });
  });
});
