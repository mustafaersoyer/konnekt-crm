import { describe, it, expect, vi, beforeEach } from "vitest";
import { createActivityService } from "./activity.service";
import type { ActivityRepository } from "./activity.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): ActivityRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
    countByEntity: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { limit: 20, sortOrder: "desc" as const };

describe("ActivityService", () => {
  let repo: ActivityRepository;
  let service: ReturnType<typeof createActivityService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createActivityService(repo);
  });

  describe("list", () => {
    it("calls repo.findAll with correct workspaceId", async () => {
      const result = { data: [], nextCursor: null, hasMore: false };
      vi.mocked(repo.findAll).mockResolvedValue(result);

      const out = await service.list(ctx, query);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId, query);
      expect(out).toEqual(result);
    });

    it("passes entity filter to repo", async () => {
      const result = { data: [], nextCursor: null, hasMore: false };
      vi.mocked(repo.findAll).mockResolvedValue(result);

      const filterQuery = { ...query, contactId: "con-1" };
      await service.list(ctx, filterQuery);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId, filterQuery);
    });
  });

  describe("getById", () => {
    it("returns activity when found", async () => {
      const activity = { id: "act-1", type: "note", title: "Test" } as any;
      vi.mocked(repo.findById).mockResolvedValue(activity);

      const out = await service.getById(ctx, "act-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "act-1");
      expect(out).toEqual(activity);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "act-1")).rejects.toThrow(NotFoundError);
    });
  });

  describe("create", () => {
    it("creates activity with createdBy from context", async () => {
      const data = { type: "note" as const, title: "Test note", metadata: {} };
      const created = { id: "act-1", ...data, createdBy: "user-1" } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, ctx.userId, data);
      expect(out).toEqual(created);
    });
  });

  describe("delete", () => {
    it("deletes activity successfully", async () => {
      const deleted = { id: "act-1" } as any;
      vi.mocked(repo.delete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "act-1");

      expect(repo.delete).toHaveBeenCalledWith(ctx.workspaceId, "act-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when activity not found", async () => {
      vi.mocked(repo.delete).mockResolvedValue(null);

      await expect(service.delete(ctx, "act-1")).rejects.toThrow(NotFoundError);
    });
  });
});
