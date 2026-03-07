import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.NODE_ENV = "development";

const COMPANY_ID = "20000000-0000-0000-0000-000000000001";
const OWNER_ID = "00000000-0000-0000-0000-000000000001";
const now = new Date("2025-01-01T00:00:00Z");

const mockCompany = {
  id: COMPANY_ID,
  workspaceId: "ws-1",
  name: "Acme Corp",
  domain: "acme.com",
  industry: "Technology",
  size: "50-200",
  address: "123 Main St",
  phone: "+1234567890",
  logoUrl: null,
  tags: ["test"],
  customFields: {},
  ownerId: OWNER_ID,
  createdAt: now,
  updatedAt: now,
  deletedAt: null,
};

const { mockRepo } = vi.hoisted(() => ({
  mockRepo: {
    findAll: vi.fn(),
    findById: vi.fn(),
    findByDomain: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    count: vi.fn(),
  },
}));

vi.mock("@konnekt/db", () => ({
  createDb: vi.fn(() => ({})),
  users: {},
  sessions: {},
}));

vi.mock("../../../apps/api/src/features/companies/company.repository", () => ({
  createCompanyRepository: vi.fn(() => mockRepo),
}));

import { createCompanyRouter } from "../../../apps/api/src/features/companies/company.routes";
import { handleError } from "../../../apps/api/src/middleware/error-handler";

const router = createCompanyRouter("");
router.onError(handleError);

function json(data: unknown) {
  return {
    method: "POST" as const,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

describe("Companies API Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockRepo.findAll.mockResolvedValue({
      data: [mockCompany],
      nextCursor: null,
      hasMore: false,
    });
    mockRepo.findById.mockResolvedValue(mockCompany);
    mockRepo.findByDomain.mockResolvedValue(null);
    mockRepo.create.mockImplementation((_wsId: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockCompany, ...data }),
    );
    mockRepo.update.mockImplementation((_wsId: string, _id: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockCompany, ...data }),
    );
    mockRepo.softDelete.mockResolvedValue({ ...mockCompany, deletedAt: now });
    mockRepo.count.mockResolvedValue(1);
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

    it("returns company data with serialized dates", async () => {
      const res = await router.request("/");
      const body = await res.json();

      expect(body.data[0]).toMatchObject({
        id: COMPANY_ID,
        name: "Acme Corp",
        domain: "acme.com",
        industry: "Technology",
      });
      expect(body.data[0].createdAt).toBe("2025-01-01T00:00:00.000Z");
    });
  });

  describe("GET /:id", () => {
    it("returns 200 with company data", async () => {
      const res = await router.request(`/${COMPANY_ID}`);
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data).toMatchObject({
        id: COMPANY_ID,
        name: "Acme Corp",
      });
    });

    it("returns 404 when company not found", async () => {
      mockRepo.findById.mockResolvedValue(null);
      const res = await router.request(`/${COMPANY_ID}`);
      expect(res.status).toBe(404);

      const body = await res.json();
      expect(body.type).toBe("not-found");
    });
  });

  describe("POST /", () => {
    it("creates company and returns 201", async () => {
      const payload = {
        name: "New Corp",
        domain: "newcorp.com",
        tags: [],
        customFields: {},
      };

      const res = await router.request("/", json(payload));
      expect(res.status).toBe(201);

      const body = await res.json();
      expect(body.data.name).toBe("New Corp");
      expect(mockRepo.create).toHaveBeenCalledOnce();
    });

    it("returns validation error for missing required fields", async () => {
      const res = await router.request("/", json({}));
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });

    it("returns 409 when domain already exists", async () => {
      mockRepo.findByDomain.mockResolvedValue({ id: "other-id", domain: "acme.com" });

      const payload = {
        name: "Acme 2",
        domain: "acme.com",
        tags: [],
        customFields: {},
      };

      const res = await router.request("/", json(payload));
      expect(res.status).toBe(409);

      const body = await res.json();
      expect(body.type).toBe("conflict");
    });
  });

  describe("PATCH /:id", () => {
    it("updates company and returns 200", async () => {
      const res = await router.request(`/${COMPANY_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Updated Corp" }),
      });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data.name).toBe("Updated Corp");
    });

    it("returns 404 when updating non-existent company", async () => {
      mockRepo.findById.mockResolvedValue(null);

      const res = await router.request(`/${COMPANY_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Updated" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /:id", () => {
    it("soft deletes and returns 200", async () => {
      const res = await router.request(`/${COMPANY_ID}`, { method: "DELETE" });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.message).toBe("Company deleted");
      expect(mockRepo.softDelete).toHaveBeenCalledOnce();
    });

    it("returns 404 when deleting non-existent company", async () => {
      mockRepo.findById.mockResolvedValue(null);

      const res = await router.request(`/${COMPANY_ID}`, { method: "DELETE" });
      expect(res.status).toBe(404);
    });
  });
});
