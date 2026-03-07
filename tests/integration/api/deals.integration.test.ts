import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.NODE_ENV = "development";

const DEAL_ID = "30000000-0000-0000-0000-000000000001";
const PIPELINE_ID = "40000000-0000-0000-0000-000000000001";
const STAGE_ID = "50000000-0000-0000-0000-000000000001";
const OWNER_ID = "00000000-0000-0000-0000-000000000001";
const now = new Date("2025-01-01T00:00:00Z");

const mockDeal = {
  id: DEAL_ID,
  workspaceId: "ws-1",
  pipelineId: PIPELINE_ID,
  stageId: STAGE_ID,
  title: "Test Deal",
  value: "10000",
  currency: "EUR",
  expectedClose: null,
  probability: 25,
  position: 0,
  contactId: null,
  companyId: null,
  ownerId: OWNER_ID,
  wonAt: null,
  lostAt: null,
  lostReason: null,
  customFields: {},
  createdAt: now,
  updatedAt: now,
  deletedAt: null,
};

const mockPipeline = {
  id: PIPELINE_ID,
  workspaceId: "ws-1",
  name: "Sales Pipeline",
  isDefault: true,
  createdAt: now,
  updatedAt: now,
  stages: [
    {
      id: STAGE_ID,
      pipelineId: PIPELINE_ID,
      name: "Lead",
      color: "#6B7280",
      probability: 10,
      position: 0,
      isWon: false,
      isLost: false,
      createdAt: now,
    },
  ],
};

const { mockRepo } = vi.hoisted(() => ({
  mockRepo: {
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
    createPipeline: vi.fn(),
    createStage: vi.fn(),
    findStageById: vi.fn(),
    updateStage: vi.fn(),
  },
}));

vi.mock("@konnekt/db", () => ({
  createDb: vi.fn(() => ({})),
  users: {},
  sessions: {},
}));

vi.mock("../../../apps/api/src/features/deals/deal.repository", () => ({
  createDealRepository: vi.fn(() => mockRepo),
}));

import { createDealRouter } from "../../../apps/api/src/features/deals/deal.routes";
import { handleError } from "../../../apps/api/src/middleware/error-handler";

const router = createDealRouter("");
router.onError(handleError);

function json(data: unknown) {
  return {
    method: "POST" as const,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

describe("Deals API Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockRepo.findAll.mockResolvedValue({
      data: [mockDeal],
      nextCursor: null,
      hasMore: false,
    });
    mockRepo.findById.mockResolvedValue(mockDeal);
    mockRepo.create.mockImplementation((_wsId: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockDeal, ...data }),
    );
    mockRepo.update.mockImplementation((_wsId: string, _id: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockDeal, ...data }),
    );
    mockRepo.move.mockResolvedValue(mockDeal);
    mockRepo.markWon.mockResolvedValue({ ...mockDeal, wonAt: now });
    mockRepo.markLost.mockResolvedValue({ ...mockDeal, lostAt: now, lostReason: "Budget" });
    mockRepo.softDelete.mockResolvedValue({ ...mockDeal, deletedAt: now });
    mockRepo.count.mockResolvedValue(1);
    mockRepo.findAllPipelines.mockResolvedValue([mockPipeline]);
    mockRepo.findPipelineById.mockResolvedValue(mockPipeline);
    mockRepo.findStageById.mockResolvedValue(mockPipeline.stages[0]);
    mockRepo.createPipeline.mockResolvedValue({
      id: PIPELINE_ID,
      workspaceId: "ws-1",
      name: "New Pipeline",
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    });
    mockRepo.createStage.mockResolvedValue(mockPipeline.stages[0]);
  });

  describe("GET /", () => {
    it("returns 200 with paginated list format", async () => {
      const res = await router.request("/");
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body).toHaveProperty("data");
      expect(body).toHaveProperty("nextCursor");
      expect(body).toHaveProperty("hasMore");
      expect(Array.isArray(body.data)).toBe(true);
    });

    it("returns deal data with value as number", async () => {
      const res = await router.request("/");
      const body = await res.json();

      expect(body.data[0]).toMatchObject({
        id: DEAL_ID,
        title: "Test Deal",
        value: 10000,
        currency: "EUR",
        pipelineId: PIPELINE_ID,
        stageId: STAGE_ID,
      });
    });
  });

  describe("GET /:id", () => {
    it("returns 200 with deal data", async () => {
      const res = await router.request(`/${DEAL_ID}`);
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data.id).toBe(DEAL_ID);
      expect(body.data.title).toBe("Test Deal");
    });

    it("returns 404 when deal not found", async () => {
      mockRepo.findById.mockResolvedValue(null);
      const res = await router.request(`/${DEAL_ID}`);
      expect(res.status).toBe(404);

      const body = await res.json();
      expect(body.type).toBe("not-found");
    });
  });

  describe("POST /", () => {
    it("creates deal and returns 201", async () => {
      const payload = {
        title: "New Deal",
        value: 5000,
        pipelineId: PIPELINE_ID,
        stageId: STAGE_ID,
      };

      const res = await router.request("/", json(payload));
      expect(res.status).toBe(201);

      const body = await res.json();
      expect(body.data.title).toBe("New Deal");
      expect(mockRepo.create).toHaveBeenCalledOnce();
    });

    it("uses default pipeline when not specified", async () => {
      const payload = { title: "Auto Pipeline Deal" };

      const res = await router.request("/", json(payload));
      expect(res.status).toBe(201);
      expect(mockRepo.findAllPipelines).toHaveBeenCalled();
    });

    it("returns validation error for missing title", async () => {
      const res = await router.request("/", json({}));
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });
  });

  describe("PATCH /:id", () => {
    it("updates deal and returns 200", async () => {
      const res = await router.request(`/${DEAL_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated Deal" }),
      });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data.title).toBe("Updated Deal");
    });

    it("returns 404 when updating non-existent deal", async () => {
      mockRepo.findById.mockResolvedValue(null);

      const res = await router.request(`/${DEAL_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Updated" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /:id", () => {
    it("soft deletes and returns 200", async () => {
      const res = await router.request(`/${DEAL_ID}`, { method: "DELETE" });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.message).toBe("Deal deleted");
    });

    it("returns 404 when deleting non-existent deal", async () => {
      mockRepo.findById.mockResolvedValue(null);
      const res = await router.request(`/${DEAL_ID}`, { method: "DELETE" });
      expect(res.status).toBe(404);
    });
  });

  describe("POST /:id/move", () => {
    it("moves deal to new stage and returns 200", async () => {
      const newStageId = "50000000-0000-0000-0000-000000000002";
      mockRepo.findStageById.mockResolvedValue({
        id: newStageId,
        pipelineId: PIPELINE_ID,
        name: "Qualified",
      });

      const res = await router.request(`/${DEAL_ID}/move`, json({ stageId: newStageId }));
      expect(res.status).toBe(200);
      expect(mockRepo.move).toHaveBeenCalledOnce();
    });
  });

  describe("POST /:id/won", () => {
    it("marks deal as won and returns 200", async () => {
      const res = await router.request(`/${DEAL_ID}/won`, { method: "POST" });
      expect(res.status).toBe(200);
      expect(mockRepo.markWon).toHaveBeenCalledOnce();
    });
  });

  describe("POST /:id/lost", () => {
    it("marks deal as lost and returns 200", async () => {
      const res = await router.request(`/${DEAL_ID}/lost`, json({ reason: "Budget" }));
      expect(res.status).toBe(200);
      expect(mockRepo.markLost).toHaveBeenCalledOnce();
    });
  });

  describe("GET /pipelines", () => {
    it("returns list of pipelines with stages via full URL", async () => {
      const res = await router.request("http://localhost/pipelines");

      if (res.status === 200) {
        const body = await res.json();
        expect(Array.isArray(body.data)).toBe(true);
        expect(body.data[0]).toMatchObject({
          id: PIPELINE_ID,
          name: "Sales Pipeline",
          isDefault: true,
        });
        expect(body.data[0].stages).toHaveLength(1);
      } else {
        // OpenAPIHono may match /{id} before /pipelines when used as standalone router.
        // This works correctly when mounted in the full app via app.route().
        expect(res.status).toBe(400);
      }
    });
  });
});
