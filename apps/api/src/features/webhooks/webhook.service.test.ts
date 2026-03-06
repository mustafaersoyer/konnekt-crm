import { describe, it, expect, vi, beforeEach } from "vitest";
import { createWebhookService } from "./webhook.service";
import type { WebhookRepository } from "./webhook.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): WebhookRepository {
  return {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    findDeliveriesByWebhookId: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };

describe("WebhookService", () => {
  let repo: WebhookRepository;
  let service: ReturnType<typeof createWebhookService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createWebhookService(repo);
  });

  describe("list", () => {
    it("calls repo.findAll with workspaceId", async () => {
      const webhooks = [{ id: "wh-1", url: "https://example.com" }] as any;
      vi.mocked(repo.findAll).mockResolvedValue(webhooks);

      const out = await service.list(ctx);

      expect(repo.findAll).toHaveBeenCalledWith(ctx.workspaceId);
      expect(out).toEqual(webhooks);
    });
  });

  describe("getById", () => {
    it("returns webhook when found", async () => {
      const webhook = { id: "wh-1", url: "https://example.com", events: ["contact.created"] } as any;
      vi.mocked(repo.findById).mockResolvedValue(webhook);

      const out = await service.getById(ctx, "wh-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "wh-1");
      expect(out).toEqual(webhook);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.getById(ctx, "wh-1")).rejects.toThrow(NotFoundError);
      await expect(service.getById(ctx, "wh-1")).rejects.toThrow(
        /Webhook with id 'wh-1' not found/,
      );
    });
  });

  describe("create", () => {
    it("calls repo.create with workspaceId, userId and data", async () => {
      const data = {
        url: "https://example.com/webhook",
        events: ["contact.created"],
        isActive: true,
      };
      const created = { id: "wh-1", ...data } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      const out = await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(
        ctx.workspaceId,
        ctx.userId,
        expect.objectContaining({
          url: data.url,
          events: data.events,
          isActive: data.isActive,
        }),
      );
      expect(out).toEqual(created);
    });

    it("generates secret when not provided", async () => {
      const data = {
        url: "https://example.com/webhook",
        events: ["contact.created"],
        isActive: true,
      };
      const created = { id: "wh-1", secret: "abc123" } as any;
      vi.mocked(repo.create).mockResolvedValue(created);

      await service.create(ctx, data);

      expect(repo.create).toHaveBeenCalledWith(
        ctx.workspaceId,
        ctx.userId,
        expect.objectContaining({
          url: data.url,
          events: data.events,
          secret: expect.any(String),
        }),
      );
    });
  });

  describe("update", () => {
    it("updates webhook successfully", async () => {
      const webhook = { id: "wh-1", url: "https://example.com" } as any;
      const updated = { id: "wh-1", url: "https://new.com", isActive: false } as any;
      vi.mocked(repo.findById).mockResolvedValue(webhook);
      vi.mocked(repo.update).mockResolvedValue(updated);

      const out = await service.update(ctx, "wh-1", { url: "https://new.com", isActive: false });

      expect(repo.update).toHaveBeenCalledWith(ctx.workspaceId, "wh-1", {
        url: "https://new.com",
        isActive: false,
      });
      expect(out).toEqual(updated);
    });

    it("throws NotFoundError for non-existent webhook", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(
        service.update(ctx, "wh-1", { isActive: false }),
      ).rejects.toThrow(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("deletes webhook successfully", async () => {
      const webhook = { id: "wh-1" } as any;
      const deleted = { id: "wh-1" } as any;
      vi.mocked(repo.findById).mockResolvedValue(webhook);
      vi.mocked(repo.delete).mockResolvedValue(deleted);

      const out = await service.delete(ctx, "wh-1");

      expect(repo.delete).toHaveBeenCalledWith(ctx.workspaceId, "wh-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when webhook not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.delete(ctx, "wh-1")).rejects.toThrow(NotFoundError);
      expect(repo.delete).not.toHaveBeenCalled();
    });
  });

  describe("listDeliveries", () => {
    it("returns deliveries for webhook", async () => {
      const webhook = { id: "wh-1" } as any;
      const deliveries = [{ id: "d-1", event: "contact.created", status: "delivered" }] as any;
      vi.mocked(repo.findById).mockResolvedValue(webhook);
      vi.mocked(repo.findDeliveriesByWebhookId).mockResolvedValue(deliveries);

      const out = await service.listDeliveries(ctx, "wh-1");

      expect(repo.findById).toHaveBeenCalledWith(ctx.workspaceId, "wh-1");
      expect(repo.findDeliveriesByWebhookId).toHaveBeenCalledWith("wh-1", undefined);
      expect(out).toEqual(deliveries);
    });

    it("throws NotFoundError when webhook not found", async () => {
      vi.mocked(repo.findById).mockResolvedValue(null);

      await expect(service.listDeliveries(ctx, "wh-1")).rejects.toThrow(NotFoundError);
      expect(repo.findDeliveriesByWebhookId).not.toHaveBeenCalled();
    });
  });
});
