import { describe, it, expect, vi, beforeEach } from "vitest";
import { createCustomFieldService } from "./custom-field.service";
import type { CustomFieldRepository } from "./custom-field.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): CustomFieldRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };

describe("CustomFieldService", () => {
  let repo: CustomFieldRepository;
  let service: ReturnType<typeof createCustomFieldService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createCustomFieldService(repo);
  });

  describe("list", () => {
    it("calls repo.findAll with workspaceId", async () => {
      const result = [{ id: "f-1", name: "Industry", entityType: "contact" }];
      vi.mocked(repo.findAll).mockResolvedValue(result as never);

      const out = await service.list(ctx);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId, undefined);
      expect(out).toEqual(result);
    });

    it("passes entityType when provided", async () => {
      const result: never[] = [];
      vi.mocked(repo.findAll).mockResolvedValue(result);

      await service.list(ctx, "contact");

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId, "contact");
    });
  });

  describe("getById", () => {
    it("returns field when found", async () => {
      const field = {
        id: "f-1",
        workspaceId: "ws-1",
        name: "Industry",
        entityType: "contact",
      } as never;
      vi.mocked(repo.findById).mockResolvedValue(field);

      const out = await service.getById(ctx, "f-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "f-1");
      expect(out).toEqual(field);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "f-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "f-1")).rejects.toThrow(
        /Custom field with id 'f-1' not found/,
      );
    });
  });

  describe("create", () => {
    it("calls repo.create with correct data", async () => {
      const data = {
        name: "Industry",
        fieldType: "select" as const,
        entityType: "contact" as const,
        options: ["Tech", "Finance"],
        isRequired: false,
      };
      const created = { id: "f-1", ...data } as never;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, data);
      expect(out).toEqual(created);
    });
  });

  describe("update", () => {
    it("throws NotFoundError for non-existent field", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(
        service.update(ctx, "f-1", { name: "Updated" }),
      ).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("updates when field exists", async () => {
      const field = { id: "f-1", name: "Industry" } as never;
      const updated = { id: "f-1", name: "Updated Name" } as never;
      vi.mocked(repo.findById).mockResolvedValue(field);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "f-1", { name: "Updated Name" });

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "f-1");
      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "f-1", {
        name: "Updated Name",
      });
      expect(out).toEqual(updated);
    });
  });

  describe("delete", () => {
    it("calls repo.delete when field exists", async () => {
      const field = { id: "f-1" } as never;
      const deleted = { id: "f-1" } as never;
      vi.mocked(repo.findById).mockResolvedValue(field);
      vi.mocked(repo.delete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "f-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "f-1");
      expect(repo.delete).toHaveBeenCalledWith(ctx.workspaceId, "f-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when field not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "f-1")).rejects.toThrow(NotFoundError);
      expect(repo.delete).not.toHaveBeenCalled();
    });
  });
});
