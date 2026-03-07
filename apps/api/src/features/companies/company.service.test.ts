import { describe, it, expect, vi, beforeEach } from "vitest";
import { createCompanyService } from "./company.service";
import type { CompanyRepository } from "./company.repository";
import { NotFoundError, ConflictError } from "../../lib/errors";

function createMockRepo(): CompanyRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByDomain: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    count: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { page: 1, pageSize: 20, sortBy: "createdAt" as const, sortOrder: "desc" as const };

describe("CompanyService", () => {
  let repo: CompanyRepository;
  let service: ReturnType<typeof createCompanyService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createCompanyService(repo);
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
    it("returns company when found", async () => {
      const company = { id: "co-1", workspaceId: "ws-1", name: "Acme" } as any;
      vi.mocked(repo.findById).mockResolvedValue(company);

      const out = await service.getById(ctx, "co-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "co-1");
      expect(out).toEqual(company);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "co-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "co-1")).rejects.toThrow(/Company with id 'co-1' not found/);
    });
  });

  describe("create", () => {
    it("calls repo.create with ownerId defaulting to ctx.userId", async () => {
      const data = { name: "Acme Inc", tags: [] as string[], customFields: {} };
      const created = { id: "co-1", ...data, ownerId: "user-1" } as any;
      vi.mocked(repo.findByDomain).mockResolvedValue(null);
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, {
        ...data,
        ownerId: ctx.userId,
      });
      expect(out).toEqual(created);
    });

    it("throws ConflictError when domain already exists", async () => {
      const data = { name: "Acme", domain: "acme.com", tags: [] as string[], customFields: {} };
      vi.mocked(repo.findByDomain).mockResolvedValue({ id: "co-2", domain: "acme.com" } as any);

      await expect(service.create(ctx, data)).rejects.toThrow(ConflictError);
      await expect(service.create(ctx, data)).rejects.toThrow(/domain 'acme.com' already exists/);
      expect(repo.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("throws NotFoundError for non-existent company", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "co-1", { name: "New Name" })).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("throws ConflictError when domain conflicts with another company", async () => {
      const company = { id: "co-1", domain: "old.com" } as any;
      const existing = { id: "co-2", domain: "new.com" } as any;
      vi.mocked(repo.findById).mockResolvedValue(company);
      vi.mocked(repo.findByDomain).mockResolvedValue(existing);

      await expect(service.update(ctx, "co-1", { domain: "new.com" })).rejects.toThrow(
        ConflictError,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("updates successfully when no conflict", async () => {
      const company = { id: "co-1", name: "Acme" } as any;
      const updated = { id: "co-1", name: "Acme Updated" } as any;
      vi.mocked(repo.findById).mockResolvedValue(company);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "co-1", { name: "Acme Updated" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "co-1", { name: "Acme Updated" });
      expect(out).toEqual(updated);
    });
  });

  describe("delete", () => {
    it("calls repo.softDelete", async () => {
      const company = { id: "co-1" } as any;
      const deleted = { id: "co-1", deletedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(company);
      vi.mocked(repo.softDelete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "co-1");

      expect(repo.softDelete).toHaveBeenCalledWith(ctx.workspaceId, "co-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when company not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "co-1")).rejects.toThrow(NotFoundError);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });
});
