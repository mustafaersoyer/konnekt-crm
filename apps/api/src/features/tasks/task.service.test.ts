import { describe, it, expect, vi, beforeEach } from "vitest";
import { createTaskService } from "./task.service";
import type { TaskRepository } from "./task.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): TaskRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    complete: vi.fn(),
    softDelete: vi.fn(),
    count: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { page: 1, pageSize: 20, sortBy: "createdAt" as const, sortOrder: "desc" as const };

describe("TaskService", () => {
  let repo: TaskRepository;
  let service: ReturnType<typeof createTaskService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createTaskService(repo);
  });

  describe("list", () => {
    it("calls repo.findAll with correct workspaceId", async () => {
      const result = { data: [] as any[], pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 } };
      vi.mocked(repo.findAll).mockResolvedValue(result);

      const out = await service.list(ctx, query);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId, query);
      expect(out).toEqual(result);
    });
  });

  describe("getById", () => {
    it("returns task when found", async () => {
      const task = { id: "t-1", workspaceId: "ws-1", title: "Task A" } as any;
      vi.mocked(repo.findById).mockResolvedValue(task);

      const out = await service.getById(ctx, "t-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "t-1");
      expect(out).toEqual(task);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "t-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "t-1")).rejects.toThrow(/Task with id 't-1' not found/);
    });
  });

  describe("create", () => {
    it("calls repo.create with workspaceId and userId", async () => {
      const data = { title: "Task A", status: "todo" as const, priority: "medium" as const };
      const created = { id: "t-1", ...data, createdBy: "user-1" } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, ctx.userId, data);
      expect(out).toEqual(created);
    });
  });

  describe("update", () => {
    it("updates task successfully", async () => {
      const task = { id: "t-1", title: "Task A" } as any;
      const updated = { id: "t-1", title: "Task B" } as any;
      vi.mocked(repo.findById).mockResolvedValue(task);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "t-1", { title: "Task B" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "t-1", { title: "Task B" });
      expect(out).toEqual(updated);
    });

    it("throws NotFoundError for non-existent task", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "t-1", { title: "New" })).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe("complete", () => {
    it("completes task successfully", async () => {
      const task = { id: "t-1" } as any;
      const completed = { id: "t-1", status: "done", completedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(task);
      vi.mocked(repo.complete).mockResolvedValue(completed);

      const out = await service.complete(ctx, "t-1");

      expect(repo.complete).toHaveBeenCalledWith(ctx.workspaceId, "t-1");
      expect(out).toEqual(completed);
    });

    it("throws NotFoundError when task not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.complete(ctx, "t-1")).rejects.toThrow(NotFoundError);
      expect(repo.complete).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("calls repo.softDelete", async () => {
      const task = { id: "t-1" } as any;
      const deleted = { id: "t-1", deletedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(task);
      vi.mocked(repo.softDelete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "t-1");

      expect(repo.softDelete).toHaveBeenCalledWith(ctx.workspaceId, "t-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when task not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "t-1")).rejects.toThrow(NotFoundError);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });
});
