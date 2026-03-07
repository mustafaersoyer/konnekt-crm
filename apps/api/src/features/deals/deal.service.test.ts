import { describe, it, expect, vi, beforeEach } from "vitest";
import { createDealService } from "./deal.service";
import type { DealRepository } from "./deal.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): DealRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    move: vi.fn(),
    markWon: vi.fn(),
    markLost: vi.fn(),
    softDelete: vi.fn(),
    count: vi.fn(),
    findAllPipelines: vi.fn(),
    findPipelineById: vi.fn(),
    findStageById: vi.fn(),
    createPipeline: vi.fn(),
    createStage: vi.fn(),
    createStages: vi.fn(),
    updateStage: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };
const query = { page: 1, pageSize: 20, sortBy: "createdAt" as const, sortOrder: "desc" as const };

describe("DealService", () => {
  let repo: DealRepository;
  let service: ReturnType<typeof createDealService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createDealService(repo);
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
    it("returns deal when found", async () => {
      const deal = { id: "d-1", workspaceId: "ws-1", title: "Deal A" } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);

      const out = await service.getById(ctx, "d-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "d-1");
      expect(out).toEqual(deal);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "d-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "d-1")).rejects.toThrow(/Deal with id 'd-1' not found/);
    });
  });

  describe("create", () => {
    it("calls repo.create with pipelineId and stageId when provided", async () => {
      const data = {
        title: "Deal A",
        pipelineId: "pipe-1",
        stageId: "stage-1",
        customFields: {} as Record<string, unknown>,
        currency: "EUR",
      };
      const created = { id: "d-1", ...data, ownerId: "user-1" } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, {
        ...data,
        ownerId: ctx.userId,
      });
      expect(out).toEqual(created);
    });

    it("uses default pipeline when pipelineId not provided", async () => {
      const defaultPipeline = {
        id: "pipe-1",
        isDefault: true,
        stages: [{ id: "stage-1", name: "Lead" }],
      } as any;
      const data = { title: "Deal A", customFields: {} as Record<string, unknown>, currency: "EUR" };
      const created = { id: "d-1", pipelineId: "pipe-1", stageId: "stage-1" } as any;
      vi.mocked(repo.findAllPipelines).mockResolvedValue([defaultPipeline]);
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.findAllPipelines).toHaveBeenCalledWith(ctx.workspaceId);
      expect(repo.create).toHaveBeenCalledWith(ctx.workspaceId, {
        ...data,
        pipelineId: "pipe-1",
        stageId: "stage-1",
        ownerId: ctx.userId,
      });
      expect(out).toEqual(created);
    });

    it("throws NotFoundError when no default pipeline exists", async () => {
      vi.mocked(repo.findAllPipelines).mockResolvedValue([]);

      await expect(service.create(ctx, { title: "Deal A", customFields: {}, currency: "EUR" })).rejects.toThrow(NotFoundError);
      await expect(service.create(ctx, { title: "Deal A", customFields: {}, currency: "EUR" })).rejects.toThrow(/Default pipeline/);
    });
  });

  describe("update", () => {
    it("updates deal successfully", async () => {
      const deal = { id: "d-1", title: "Deal A" } as any;
      const updated = { id: "d-1", title: "Deal B" } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "d-1", { title: "Deal B" });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "d-1", { title: "Deal B" });
      expect(out).toEqual(updated);
    });

    it("throws NotFoundError for non-existent deal", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.update(ctx, "d-1", { title: "New" })).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe("move", () => {
    it("moves deal to new stage", async () => {
      const deal = { id: "d-1" } as any;
      const stage = { id: "stage-2" } as any;
      const moved = { id: "d-1", stageId: "stage-2" } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.findStageById).mockResolvedValue(stage);
      vi.mocked(repo.move).mockResolvedValue(moved);

      const out = await service.move(ctx, "d-1", { stageId: "stage-2" });

      expect(repo.findStageById).toHaveBeenCalledWith("stage-2");
      expect(repo.move).toHaveBeenCalledWith(ctx.workspaceId, "d-1", { stageId: "stage-2" });
      expect(out).toEqual(moved);
    });

    it("throws NotFoundError when stage not found", async () => {
      const deal = { id: "d-1" } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.findStageById).mockResolvedValue(null);

      await expect(service.move(ctx, "d-1", { stageId: "stage-99" })).rejects.toThrow(NotFoundError);
      await expect(service.move(ctx, "d-1", { stageId: "stage-99" })).rejects.toThrow(
        /Stage with id 'stage-99' not found/,
      );
      expect(repo.move).not.toHaveBeenCalled();
    });
  });

  describe("markWon", () => {
    it("marks deal as won", async () => {
      const deal = { id: "d-1" } as any;
      const won = { id: "d-1", wonAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.markWon).mockResolvedValue(won);

      const out = await service.markWon(ctx, "d-1");

      expect(repo.markWon).toHaveBeenCalledWith(ctx.workspaceId, "d-1");
      expect(out).toEqual(won);
    });

    it("throws NotFoundError when deal not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.markWon(ctx, "d-1")).rejects.toThrow(NotFoundError);
      expect(repo.markWon).not.toHaveBeenCalled();
    });
  });

  describe("markLost", () => {
    it("marks deal as lost with optional reason", async () => {
      const deal = { id: "d-1" } as any;
      const lost = { id: "d-1", lostAt: new Date(), lostReason: "Budget" } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.markLost).mockResolvedValue(lost);

      const out = await service.markLost(ctx, "d-1", "Budget");

      expect(repo.markLost).toHaveBeenCalledWith(ctx.workspaceId, "d-1", "Budget");
      expect(out).toEqual(lost);
    });

    it("throws NotFoundError when deal not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.markLost(ctx, "d-1")).rejects.toThrow(NotFoundError);
      expect(repo.markLost).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("calls repo.softDelete", async () => {
      const deal = { id: "d-1" } as any;
      const deleted = { id: "d-1", deletedAt: new Date() } as any;
      vi.mocked(repo.findById).mockResolvedValue(deal);
      vi.mocked(repo.softDelete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "d-1");

      expect(repo.softDelete).toHaveBeenCalledWith(ctx.workspaceId, "d-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when deal not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "d-1")).rejects.toThrow(NotFoundError);
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });
});
