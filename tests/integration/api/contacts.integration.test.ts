import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.NODE_ENV = "development";

const CONTACT_ID = "10000000-0000-0000-0000-000000000001";
const OWNER_ID = "00000000-0000-0000-0000-000000000001";
const now = new Date("2025-01-01T00:00:00Z");

const mockContact = {
  id: CONTACT_ID,
  workspaceId: "ws-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "+1234567890",
  title: "Engineer",
  source: "website",
  avatarUrl: null,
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
    findByEmail: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    findAllForExport: vi.fn(),
    count: vi.fn(),
    batchSoftDelete: vi.fn(),
    batchUpdate: vi.fn(),
  },
}));

vi.mock("@konnekt/db", () => ({
  createDb: vi.fn(() => ({})),
  users: {},
  sessions: {},
}));

vi.mock("../../../apps/api/src/features/contacts/contact.repository", () => ({
  createContactRepository: vi.fn(() => mockRepo),
}));

import { createContactRouter } from "../../../apps/api/src/features/contacts/contact.routes";
import { handleError } from "../../../apps/api/src/middleware/error-handler";

const router = createContactRouter("");
router.onError(handleError);

function json(data: unknown) {
  return {
    method: "POST" as const,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

describe("Contacts API Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockRepo.findAll.mockResolvedValue({
      data: [mockContact],
      nextCursor: null,
      hasMore: false,
    });
    mockRepo.findById.mockResolvedValue(mockContact);
    mockRepo.findByEmail.mockResolvedValue(null);
    mockRepo.create.mockImplementation((_wsId: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockContact, ...data }),
    );
    mockRepo.update.mockImplementation((_wsId: string, _id: string, data: Record<string, unknown>) =>
      Promise.resolve({ ...mockContact, ...data }),
    );
    mockRepo.softDelete.mockResolvedValue({ ...mockContact, deletedAt: now });
    mockRepo.findAllForExport.mockResolvedValue([]);
    mockRepo.count.mockResolvedValue(1);
    mockRepo.batchSoftDelete.mockResolvedValue(1);
    mockRepo.batchUpdate.mockResolvedValue(1);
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
      expect(body.data[0]).toMatchObject({
        id: CONTACT_ID,
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
      });
    });

    it("serializes dates as ISO strings", async () => {
      const res = await router.request("/");
      const body = await res.json();
      expect(body.data[0].createdAt).toBe("2025-01-01T00:00:00.000Z");
      expect(body.data[0].updatedAt).toBe("2025-01-01T00:00:00.000Z");
    });

    it("calls repo.findAll with workspace context", async () => {
      await router.request("/");
      expect(mockRepo.findAll).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
      );
    });
  });

  describe("GET /:id", () => {
    it("returns 200 with contact data", async () => {
      const res = await router.request(`/${CONTACT_ID}`);
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data).toMatchObject({
        id: CONTACT_ID,
        firstName: "John",
      });
    });

    it("returns 404 when contact not found", async () => {
      mockRepo.findById.mockResolvedValue(null);
      const res = await router.request(`/${CONTACT_ID}`);
      expect(res.status).toBe(404);

      const body = await res.json();
      expect(body.type).toBe("not-found");
    });
  });

  describe("POST /", () => {
    it("creates contact and returns 201", async () => {
      const payload = {
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@example.com",
        tags: [],
        customFields: {},
      };

      const res = await router.request("/", json(payload));
      expect(res.status).toBe(201);

      const body = await res.json();
      expect(body.data.firstName).toBe("Jane");
      expect(mockRepo.create).toHaveBeenCalledOnce();
    });

    it("returns validation error for missing required fields", async () => {
      const res = await router.request("/", json({}));
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    });

    it("returns 409 when email already exists", async () => {
      mockRepo.findByEmail.mockResolvedValue({ id: "other-id", email: "john@example.com" });

      const payload = {
        firstName: "Jane",
        lastName: "Smith",
        email: "john@example.com",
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
    it("updates contact and returns 200", async () => {
      const res = await router.request(`/${CONTACT_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: "Updated" }),
      });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.data.firstName).toBe("Updated");
      expect(mockRepo.update).toHaveBeenCalledOnce();
    });

    it("returns 404 when updating non-existent contact", async () => {
      mockRepo.findById.mockResolvedValue(null);

      const res = await router.request(`/${CONTACT_ID}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: "Updated" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /:id", () => {
    it("soft deletes and returns 200", async () => {
      const res = await router.request(`/${CONTACT_ID}`, {
        method: "DELETE",
      });
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.message).toBe("Contact deleted");
      expect(mockRepo.softDelete).toHaveBeenCalledOnce();
    });

    it("returns 404 when deleting non-existent contact", async () => {
      mockRepo.findById.mockResolvedValue(null);

      const res = await router.request(`/${CONTACT_ID}`, {
        method: "DELETE",
      });
      expect(res.status).toBe(404);
    });
  });

  describe("POST /batch", () => {
    it("batch delete returns 200 with count", async () => {
      const res = await router.request("/batch", json({
        action: "delete",
        ids: [CONTACT_ID],
      }));
      expect(res.status).toBe(200);

      const body = await res.json();
      expect(body.count).toBe(1);
    });
  });
});
