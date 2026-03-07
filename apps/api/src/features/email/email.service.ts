import type { WorkspaceContext } from "@konnekt/types";
import type {
  CreateEmailTemplateInput,
  UpdateEmailTemplateInput,
  SendEmailInput,
} from "@konnekt/validators";
import { NotFoundError, ValidationError } from "../../lib/errors";
import type { EmailRepository } from "./email.repository";

function substituteVariables(
  text: string,
  variables: Record<string, string>,
): string {
  let result = text;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "g"), value);
  }
  return result;
}

export function createEmailService(repo: EmailRepository) {
  return {
    async listTemplates(ctx: WorkspaceContext) {
      return repo.findAllTemplates(ctx.workspaceId);
    },

    async getTemplateById(ctx: WorkspaceContext, id: string) {
      const template = await repo.findTemplateById(ctx.workspaceId, id);
      if (!template) {
        throw new NotFoundError("Email template", id);
      }
      return template;
    },

    async createTemplate(
      ctx: WorkspaceContext,
      data: CreateEmailTemplateInput,
    ) {
      return repo.createTemplate(ctx.workspaceId, ctx.userId, data);
    },

    async updateTemplate(
      ctx: WorkspaceContext,
      id: string,
      data: UpdateEmailTemplateInput,
    ) {
      await this.getTemplateById(ctx, id);
      const updated = await repo.updateTemplate(ctx.workspaceId, id, data);
      if (!updated) {
        throw new NotFoundError("Email template", id);
      }
      return updated;
    },

    async deleteTemplate(ctx: WorkspaceContext, id: string) {
      await this.getTemplateById(ctx, id);
      const deleted = await repo.deleteTemplate(ctx.workspaceId, id);
      if (!deleted) {
        throw new NotFoundError("Email template", id);
      }
      return deleted;
    },

    async send(ctx: WorkspaceContext, data: SendEmailInput) {
      let subject = data.subject;
      let body = data.body;

      if (data.templateId) {
        const template = await repo.findTemplateById(
          ctx.workspaceId,
          data.templateId,
        );
        if (!template) {
          throw new NotFoundError("Email template", data.templateId);
        }

        const variables = data.variables ?? {};
        subject = substituteVariables(template.subject, variables);
        body = substituteVariables(template.bodyHtml, variables);
      }

      const log = await repo.logEmail(ctx.workspaceId, {
        toEmail: data.to,
        subject,
        templateId: data.templateId,
        contactId: data.contactId,
        status: "queued",
      });

      return { id: log.id, to: data.to, subject, status: "queued" };
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
