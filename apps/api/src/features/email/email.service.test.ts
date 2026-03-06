import { describe, it, expect, vi, beforeEach } from "vitest";
import { createEmailService } from "./email.service";
import type { EmailRepository } from "./email.repository";
import { NotFoundError } from "../../lib/errors";

function createMockRepo(): EmailRepository {
  return {
    findAllTemplates: vi.fn(),
    findTemplateById: vi.fn(),
    createTemplate: vi.fn(),
    updateTemplate: vi.fn(),
    deleteTemplate: vi.fn(),
    logEmail: vi.fn(),
  };
}

const ctx = { workspaceId: "ws-1", userId: "user-1", role: "member" as const };

describe("EmailService", () => {
  let repo: EmailRepository;
  let service: ReturnType<typeof createEmailService>;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = createMockRepo();
    service = createEmailService(repo);
  });

  describe("listTemplates", () => {
    it("calls repo.findAllTemplates with workspaceId", async () => {
      const templates = [{ id: "tpl-1", name: "Welcome" }] as any;
      vi.mocked(repo.findAllTemplates).mockResolvedValue(templates);

      const out = await service.listTemplates(ctx);

      expect(repo.findAllTemplates).toHaveBeenCalledWith(ctx.workspaceId);
      expect(out).toEqual(templates);
    });
  });

  describe("getTemplateById", () => {
    it("returns template when found", async () => {
      const template = { id: "tpl-1", name: "Welcome", subject: "Hi" } as any;
      vi.mocked(repo.findTemplateById).mockResolvedValue(template);

      const out = await service.getTemplateById(ctx, "tpl-1");

      expect(repo.findTemplateById).toHaveBeenCalledWith(ctx.workspaceId, "tpl-1");
      expect(out).toEqual(template);
    });

    it("throws NotFoundError when not found", async () => {
      vi.mocked(repo.findTemplateById).mockResolvedValue(null);

      await expect(service.getTemplateById(ctx, "tpl-1")).rejects.toThrow(NotFoundError);
      await expect(service.getTemplateById(ctx, "tpl-1")).rejects.toThrow(
        /Email template with id 'tpl-1' not found/,
      );
    });
  });

  describe("createTemplate", () => {
    it("calls repo.createTemplate with workspaceId, userId and data", async () => {
      const data = {
        name: "Welcome",
        subject: "Hi {{name}}",
        body: "Hello {{name}}!",
        variables: ["name"],
      };
      const created = { id: "tpl-1", ...data } as any;
      vi.mocked(repo.createTemplate).mockResolvedValue(created);

      const out = await service.createTemplate(ctx, data);

      expect(repo.createTemplate).toHaveBeenCalledWith(
        ctx.workspaceId,
        ctx.userId,
        data,
      );
      expect(out).toEqual(created);
    });
  });

  describe("updateTemplate", () => {
    it("updates template successfully", async () => {
      const template = { id: "tpl-1", name: "Welcome" } as any;
      const updated = { id: "tpl-1", name: "Welcome Updated" } as any;
      vi.mocked(repo.findTemplateById).mockResolvedValue(template);
      vi.mocked(repo.updateTemplate).mockResolvedValue(updated);

      const out = await service.updateTemplate(ctx, "tpl-1", {
        name: "Welcome Updated",
      });

      expect(repo.updateTemplate).toHaveBeenCalledWith(ctx.workspaceId, "tpl-1", {
        name: "Welcome Updated",
      });
      expect(out).toEqual(updated);
    });

    it("throws NotFoundError for non-existent template", async () => {
      vi.mocked(repo.findTemplateById).mockResolvedValue(null);

      await expect(
        service.updateTemplate(ctx, "tpl-1", { name: "New" }),
      ).rejects.toThrow(NotFoundError);
      expect(repo.updateTemplate).not.toHaveBeenCalled();
    });
  });

  describe("deleteTemplate", () => {
    it("deletes template successfully", async () => {
      const template = { id: "tpl-1" } as any;
      const deleted = { id: "tpl-1" } as any;
      vi.mocked(repo.findTemplateById).mockResolvedValue(template);
      vi.mocked(repo.deleteTemplate).mockResolvedValue(deleted);

      const out = await service.deleteTemplate(ctx, "tpl-1");

      expect(repo.deleteTemplate).toHaveBeenCalledWith(ctx.workspaceId, "tpl-1");
      expect(out).toEqual(deleted);
    });

    it("throws NotFoundError when template not found", async () => {
      vi.mocked(repo.findTemplateById).mockResolvedValue(null);

      await expect(service.deleteTemplate(ctx, "tpl-1")).rejects.toThrow(
        NotFoundError,
      );
      expect(repo.deleteTemplate).not.toHaveBeenCalled();
    });
  });

  describe("send", () => {
    it("logs email without template", async () => {
      const log = {
        id: "log-1",
        toEmail: "test@example.com",
        subject: "Hello",
        status: "queued",
      } as any;
      vi.mocked(repo.logEmail).mockResolvedValue(log);

      const out = await service.send(ctx, {
        to: "test@example.com",
        subject: "Hello",
        body: "Hi there",
      });

      expect(repo.logEmail).toHaveBeenCalledWith(ctx.workspaceId, {
        toEmail: "test@example.com",
        subject: "Hello",
        templateId: undefined,
        contactId: undefined,
        status: "queued",
      });
      expect(out).toEqual({
        id: "log-1",
        to: "test@example.com",
        subject: "Hello",
        status: "queued",
      });
    });

    it("uses template and substitutes variables when templateId provided", async () => {
      const template = {
        id: "tpl-1",
        subject: "Hi {{name}}",
        bodyHtml: "Hello {{name}}, welcome!",
      } as any;
      const log = { id: "log-1", toEmail: "u@x.com", subject: "Hi John", status: "queued" } as any;
      vi.mocked(repo.findTemplateById).mockResolvedValue(template);
      vi.mocked(repo.logEmail).mockResolvedValue(log);

      const out = await service.send(ctx, {
        to: "u@x.com",
        subject: "ignored",
        body: "ignored",
        templateId: "tpl-1",
        variables: { name: "John" },
      });

      expect(repo.findTemplateById).toHaveBeenCalledWith(ctx.workspaceId, "tpl-1");
      expect(repo.logEmail).toHaveBeenCalledWith(ctx.workspaceId, {
        toEmail: "u@x.com",
        subject: "Hi John",
        templateId: "tpl-1",
        contactId: undefined,
        status: "queued",
      });
      expect(out.subject).toBe("Hi John");
    });

    it("throws NotFoundError when template not found", async () => {
      vi.mocked(repo.findTemplateById).mockResolvedValue(null);

      await expect(
        service.send(ctx, {
          to: "u@x.com",
          subject: "S",
          body: "B",
          templateId: "tpl-missing",
        }),
      ).rejects.toThrow(NotFoundError);
      expect(repo.logEmail).not.toHaveBeenCalled();
    });
  });
});
