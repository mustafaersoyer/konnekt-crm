import { describe, it, expect, vi, beforeEach } from "vitest";
import { createContactService } from "./contact.service";
import type { ContactRepository } from "./contact.repository";
import { NotFoundError, ConflictError } from "../../lib/errors";

function createMockRepo(): ContactRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByEmail: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    findAllForExport: vi.fn(),
    count: vi.fn(),
    batchSoftDelete: vi.fn(),
    batchUpdate: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { page: 1, pageSize: 20, sortBy: "createdAt" as const, sortOrder: "desc" as const };

describe("ContactService", () => {
  let repo: ContactRepository;
  let service: ReturnType<typeof createContactService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createContactService(repo);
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
    it("returns contact when found", async () => {
      const contact = { id: "c-1", workspaceId: "ws-1", firstName: "John", lastName: "Doe" } as any;
      vi.mocked(repo.findById).mockResolvedValue(contact);

      const out = await service.getById(ctx, "c-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "c-1");
      expect(out).toEqual(contact);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "c-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "c-1")).rejects.toThrow(/Contact with id 'c-1' not found/);
    });
  });

  describe("create", () => {
    it("calls repo.create with ownerId defaulting to ctx.userId", async () => {
      const data = { firstName: "John", lastName: "Doe", tags: [], customFields: {} };
      const created = { id: "c-1", ...data, ownerId: "user-1" } as any;
      vi.mocked(repo.findByEmail).mockResolvedValue(null);
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, {
        ...data,
        ownerId: ctx.userId,
      });
      expect(out).toEqual(created);
    });

    it("uses provided ownerId when given", async () => {
      const data = { firstName: "John", lastName: "Doe", ownerId: "owner-2", tags: [], customFields: {} };
      const created = { id: "c-1", ...data } as any;
      vi.mocked(repo.findByEmail).mockResolvedValue(null);
      vi.mocked(repo.create).mockResolvedValue(created);

      await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, {
        ...data,
        ownerId: "owner-2",
      });
    });

    it("throws ConflictError when email already exists", async () => {
      const data = { firstName: "John", lastName: "Doe", email: "john@example.com", tags: [], customFields: {} };
      vi.mocked(repo.findByEmail).mockResolvedValue({ id: "c-2", email: "john@example.com" } as any);

      await expect(service.create(ctx, data)).rejects.toThrow(ConflictError);
      await expect(service.create(ctx, data)).rejects.toThrow(/email 'john@example.com' already exists/);
      expect(repo.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("throws NotFoundError for non-existent contact", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "c-1", { firstName: "Jane" })).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("throws ConflictError when email conflicts with another contact", async () => {
      const contact = { id: "c-1", email: "old@example.com" } as any;
      const existing = { id: "c-2", email: "new@example.com" } as any;
      vi.mocked(repo.findById).mockResolvedValue(contact);
      vi.mocked(repo.findByEmail).mockResolvedValue(existing);

      await expect(service.update(ctx, "c-1", { email: "new@example.com" })).rejects.toThrow(
        ConflictError,
      );
      await expect(service.update(ctx, "c-1", { email: "new@example.com" })).rejects.toThrow(
        /email 'new@example.com' already exists/,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("updates when email is same as current contact", async () => {
      const contact = { id: "c-1", email: "same@example.com" } as any;
      const updated = { id: "c-1", email: "same@example.com", firstName: "Jane" } as any;
      vi.mocked(repo.findById).mockResolvedValue(contact);
      vi.mocked(repo.findByEmail).mockResolvedValue(contact);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "c-1", { firstName: "Jane" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "c-1", { firstName: "Jane" });
      expect(out).toEqual(updated);
    });
  });

  describe("delete", () => {
    it("calls repo.softDelete", async () => {
      const contact = { id: "c-1" } as any;
      const deleted = { id: "c-1", deletedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(contact);
      vi.mocked(repo.softDelete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "c-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "c-1");
      expect(repo.softDelete).toHaveBeenCalledWith(ctx.workspaceId, "c-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when contact not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "c-1")).rejects.toThrow(NotFoundError);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });
});
