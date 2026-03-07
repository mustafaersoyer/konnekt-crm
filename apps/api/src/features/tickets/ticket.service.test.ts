import { describe, it, expect, vi, beforeEach } from "vitest";
import { createTicketService } from "./ticket.service";
import type { TicketRepository } from "./ticket.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): TicketRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    resolve: vi.fn(),
    close: vi.fn(),
    softDelete: vi.fn(),
    count: vi.fn(),
    addComment: vi.fn(),
    findComments: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { page: 1, pageSize: 20, sortBy: "createdAt" as const, sortOrder: "desc" as const };

describe("TicketService", () => {
  let repo: TicketRepository;
  let service: ReturnType<typeof createTicketService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createTicketService(repo);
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
    it("returns ticket when found", async () => {
      const ticket = { id: "tk-1", workspaceId: "ws-1", subject: "Bug" } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);

      const out = await service.getById(ctx, "tk-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "tk-1");
      expect(out).toEqual(ticket);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "tk-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "tk-1")).rejects.toThrow(/Ticket with id 'tk-1' not found/);
    });
  });

  describe("create", () => {
    it("calls repo.create with workspaceId and data", async () => {
      const data = { subject: "Bug", description: "Fix it", status: "open" as const, priority: "high" as const, tags: [] as string[] };
      const created = { id: "tk-1", ...data } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, data);
      expect(out).toEqual(created);
    });
  });

  describe("update", () => {
    it("updates ticket successfully", async () => {
      const ticket = { id: "tk-1", subject: "Bug" } as any;
      const updated = { id: "tk-1", subject: "Critical Bug" } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "tk-1", { subject: "Critical Bug" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "tk-1", {
        subject: "Critical Bug",
      });
      expect(out).toEqual(updated);
    });

    it("throws NotFoundError for non-existent ticket", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "tk-1", { subject: "New" })).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe("resolve", () => {
    it("resolves ticket successfully", async () => {
      const ticket = { id: "tk-1" } as any;
      const resolved = { id: "tk-1", status: "resolved", resolvedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.resolve).mockResolvedValue(resolved);

      const out = await service.resolve(ctx, "tk-1");

      expect(repo.resolve).toHaveBeenCalledWith(ctx.workspaceId, "tk-1");
      expect(out).toEqual(resolved);
    });

    it("throws NotFoundError when ticket not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.resolve(ctx, "tk-1")).rejects.toThrow(NotFoundError);
      expect(repo.resolve).not.toHaveBeenCalled();
    });
  });

  describe("close", () => {
    it("closes ticket successfully", async () => {
      const ticket = { id: "tk-1" } as any;
      const closed = { id: "tk-1", status: "closed", closedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.close).mockResolvedValue(closed);

      const out = await service.close(ctx, "tk-1");

      expect(repo.close).toHaveBeenCalledWith(ctx.workspaceId, "tk-1");
      expect(out).toEqual(closed);
    });

    it("throws NotFoundError when ticket not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.close(ctx, "tk-1")).rejects.toThrow(NotFoundError);
      expect(repo.close).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("calls repo.softDelete", async () => {
      const ticket = { id: "tk-1" } as any;
      const deleted = { id: "tk-1", deletedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.softDelete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "tk-1");

      expect(repo.softDelete).toHaveBeenCalledWith(ctx.workspaceId, "tk-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when ticket not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "tk-1")).rejects.toThrow(NotFoundError);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });

  describe("addComment", () => {
    it("adds comment with userId and body", async () => {
      const ticket = { id: "tk-1" } as any;
      const comment = { id: "cm-1", body: "Fixed", authorId: "user-1" } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.addComment).mockResolvedValue(comment);

      const out = await service.addComment(ctx, "tk-1", "Fixed");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "tk-1");
      expect(repo.addComment).toHaveBeenCalledWith("tk-1", ctx.userId, "Fixed", false);
      expect(out).toEqual(comment);
    });

    it("adds internal comment when isInternal is true", async () => {
      const ticket = { id: "tk-1" } as any;
      const comment = { id: "cm-1", isInternal: true } as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.addComment).mockResolvedValue(comment);

      await service.addComment(ctx, "tk-1", "Internal note", true);

      expect(repo.addComment).toHaveBeenCalledWith("tk-1", ctx.userId, "Internal note", true);
    });

    it("throws NotFoundError when ticket not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.addComment(ctx, "tk-1", "Comment")).rejects.toThrow(NotFoundError);
      expect(repo.addComment).not.toHaveBeenCalled();
    });
  });

  describe("getComments", () => {
    it("returns comments for ticket", async () => {
      const ticket = { id: "tk-1" } as any;
      const comments = [{ id: "cm-1", body: "First" }] as any;
      vi.mocked(repo.findById).mockResolvedValue(ticket);
      vi.mocked(repo.findComments).mockResolvedValue(comments);

      const out = await service.getComments(ctx, "tk-1");

      expect(repo.findComments).toHaveBeenCalledWith("tk-1");
      expect(out).toEqual(comments);
    });

    it("throws NotFoundError when ticket not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getComments(ctx, "tk-1")).rejects.toThrow(NotFoundError);
      expect(repo.findComments).not.toHaveBeenCalled();
    });
  });
});
