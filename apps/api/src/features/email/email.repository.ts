import { and, eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { emailTemplates, emailLogs } from "@konnekt/db";
import type {
  CreateEmailTemplateInput,
  UpdateEmailTemplateInput,
} from "@konnekt/validators";

export function createEmailRepository(db: Database) {
  return {
    async findAllTemplates(workspaceId: string) {
      return db
        .select()
        .from(emailTemplates)
        .where(eq(emailTemplates.workspaceId, workspaceId));
    },

    async findTemplateById(workspaceId: string, id: string) {
      const [row] = await db
        .select()
        .from(emailTemplates)
        .where(
          and(
            eq(emailTemplates.id, id),
            eq(emailTemplates.workspaceId, workspaceId),
          ),
        )
        .limit(1);

      return row ?? null;
    },

    async createTemplate(
      workspaceId: string,
      createdBy: string,
      data: CreateEmailTemplateInput,
    ) {
      const [row] = await db
        .insert(emailTemplates)
        .values({
          workspaceId,
          createdBy,
          name: data.name,
          subject: data.subject,
          bodyHtml: data.body,
          bodyText: null,
          variables: data.variables ?? [],
        })
        .returning();

      return row!;
    },

    async updateTemplate(
      workspaceId: string,
      id: string,
      data: UpdateEmailTemplateInput,
    ) {
      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (data.name !== undefined) updateData.name = data.name;
      if (data.subject !== undefined) updateData.subject = data.subject;
      if (data.body !== undefined) {
        updateData.bodyHtml = data.body;
      }
      if (data.variables !== undefined) updateData.variables = data.variables;

      const [row] = await db
        .update(emailTemplates)
        .set(updateData as Record<string, unknown>)
        .where(
          and(
            eq(emailTemplates.id, id),
            eq(emailTemplates.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async deleteTemplate(workspaceId: string, id: string) {
      const [row] = await db
        .delete(emailTemplates)
        .where(
          and(
            eq(emailTemplates.id, id),
            eq(emailTemplates.workspaceId, workspaceId),
          ),
        )
        .returning();

      return row ?? null;
    },

    async logEmail(
      workspaceId: string,
      data: {
        toEmail: string;
        subject: string;
        templateId?: string;
        contactId?: string;
        status?: string;
      },
    ) {
      const [row] = await db
        .insert(emailLogs)
        .values({
          workspaceId,
          toEmail: data.toEmail,
          subject: data.subject,
          templateId: data.templateId,
          contactId: data.contactId,
          status: data.status ?? "queued",
        })
        .returning();

      return row!;
    },
  };
}

export type EmailRepository = ReturnType<typeof createEmailRepository>;
