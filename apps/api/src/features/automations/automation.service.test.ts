import { describe, it, expect, vi, beforeEach } from "vitest";
import { createAutomationService } from "./automation.service";
import type { AutomationRepository } from "./automation.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): AutomationRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByTrigger: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    toggleActive: vi.fn(),
    incrementExecutionCount: vi.fn(),
    createLog: vi.fn(),
    findLogs: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };

describe("AutomationService", () => {
  let repo: AutomationRepository;
  let service: ReturnType<typeof createAutomationService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createAutomationService(repo);
  });

  describe("list", () => {
    it("calls repo.findAll with workspaceId", async () => {
      const automations: Awaited<ReturnType<typeof repo.findAll>> = [];
      vi.mocked(repo.findAll).mockResolvedValue(automations);

      const out = await service.list(ctx);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId);
      expect(out).toEqual(automations);
    });
  });

  describe("getById", () => {
    it("returns automation when found", async () => {
      const automation = {
        id: "a-1",
        workspaceId: "ws-1",
        name: "Test",
        triggerType: "contact_created",
      };
      vi.mocked(repo.findById).mockResolvedValue(automation as Awaited<ReturnType<typeof repo.findById>>);

      const out = await service.getById(ctx, "a-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "a-1");
      expect(out).toEqual(automation);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "a-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "a-1")).rejects.toThrow(
        /Automation with id 'a-1' not found/,
      );
    });
  });

  describe("create", () => {
    it("calls repo.create with correct data", async () => {
      const data = {
        name: "Welcome Email",
        trigger: "contact_created" as const,
        conditions: [] as Array<{ field: string; operator: "equals"; value?: string }>,
        actions: [{ type: "send_email" as const, config: {} }],
        isActive: true,
      };
      const created = { id: "a-1", ...data };
      vi.mocked(repo.create).mockResolvedValue(
        created as unknown as Awaited<ReturnType<typeof repo.create>>,
      );

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, ctx.userId, data);
      expect(out).toMatchObject(created);
    });
  });

  describe("update", () => {
    it("throws NotFoundError for non-existent automation", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "a-1", { name: "Updated" })).rejects.toThrow(
        NotFoundError,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    it("updates when automation exists", async () => {
      const automation = { id: "a-1", name: "Old" };
      const updated = { id: "a-1", name: "Updated" };
      vi.mocked(repo.findById).mockResolvedValue(automation as Awaited<ReturnType<typeof repo.findById>>);
      vi.mocked(repo.update).mockResolvedValue(updated as Awaited<ReturnType<typeof repo.update>>);

      const out = await service.update(ctx, "a-1", { name: "Updated" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "a-1", {
        name: "Updated",
      });
      expect(out).toEqual(updated);
    });
  });

  describe("delete", () => {
    it("calls repo.delete when automation exists", async () => {
      const automation = { id: "a-1" };
      const deleted = { id: "a-1" };
      vi.mocked(repo.findById).mockResolvedValue(automation as Awaited<ReturnType<typeof repo.findById>>);
      vi.mocked(repo.delete).mockResolvedValue(deleted as Awaited<ReturnType<typeof repo.delete>>);

      const out = await service.delete(ctx, "a-1");

      expect(repo.delete).toHaveBeenCalledWith(ctx.workspaceId, "a-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when automation not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "a-1")).rejects.toThrow(NotFoundError);
      expect(repo.delete).not.toHaveBeenCalled();
    });
  });

  describe("toggle", () => {
    it("calls repo.toggleActive when automation exists", async () => {
      const automation = { id: "a-1", isActive: true };
      const toggled = { id: "a-1", isActive: false };
      vi.mocked(repo.findById).mockResolvedValue(automation as Awaited<ReturnType<typeof repo.findById>>);
      vi.mocked(repo.toggleActive).mockResolvedValue(toggled as Awaited<ReturnType<typeof repo.toggleActive>>);

      const out = await service.toggle(ctx, "a-1", false);

      expect(repo.toggleActive).toHaveBeenCalledWith(ctx.workspaceId, "a-1", false);
      expect(out).toEqual(toggled);
    });
  });

  describe("evaluate", () => {
    it("returns empty results when no automations match trigger", async () => {
      vi.mocked(repo.findByTrigger).mockResolvedValue([]);

      const out = await service.evaluate(ctx, "contact_created", { id: "c-1" });

      expect(repo.findByTrigger).toHaveBeenCalledWith(ctx.workspaceId, "contact_created");
      expect(out).toEqual([]);
    });

    it("skips automation when conditions do not match", async () => {
      const automation = {
        id: "a-1",
        name: "Test",
        conditions: [{ field: "status", operator: "equals", value: "active" }],
        actions: [{ type: "send_email", config: {} }],
      };
      vi.mocked(repo.findByTrigger).mockResolvedValue([automation] as Awaited<ReturnType<typeof repo.findByTrigger>>);

      const out = await service.evaluate(ctx, "contact_created", {
        id: "c-1",
        status: "inactive",
      });

      expect(out).toHaveLength(1);
      expect(out[0]).toMatchObject({
        automationId: "a-1",
        automationName: "Test",
        matched: false,
        actionsExecuted: [],
      });
      expect(repo.incrementExecutionCount).not.toHaveBeenCalled();
      expect(repo.createLog).not.toHaveBeenCalled();
    });

    it("executes and logs when conditions match", async () => {
      const automation = {
        id: "a-1",
        name: "Test",
        conditions: [{ field: "status", operator: "equals", value: "active" }],
        actions: [{ type: "send_email", config: { to: "test@example.com" } }],
      };
      vi.mocked(repo.findByTrigger).mockResolvedValue([automation] as Awaited<ReturnType<typeof repo.findByTrigger>>);
      vi.mocked(repo.incrementExecutionCount).mockResolvedValue(undefined as never);
      vi.mocked(repo.createLog).mockResolvedValue({} as Awaited<ReturnType<typeof repo.createLog>>);

      const out = await service.evaluate(ctx, "contact_created", {
        id: "c-1",
        status: "active",
      });

      expect(out).toHaveLength(1);
      expect(out[0]).toMatchObject({
        automationId: "a-1",
        automationName: "Test",
        matched: true,
        actionsExecuted: [
          expect.objectContaining({
            type: "send_email",
            config: { to: "test@example.com" },
            status: "logged",
          }),
        ],
      });
      expect(repo.incrementExecutionCount).toHaveBeenCalledWith(ctx.workspaceId, "a-1");
      expect(repo.createLog).toHaveBeenCalledWith(
        "a-1",
        expect.objectContaining({
          triggerEvent: { id: "c-1", status: "active" },
          status: "success",
          actionsResult: expect.any(Array),
        }),
      );
    });
  });
});
