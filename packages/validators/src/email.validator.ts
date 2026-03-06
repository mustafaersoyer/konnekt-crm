import { z } from "zod";

export const createEmailTemplateSchema = z.object({
  name: z.string().min(1).max(200),
  subject: z.string().min(1).max(500),
  body: z.string().min(1).max(50000),
  variables: z.array(z.string()).default([]),
});

export const updateEmailTemplateSchema = createEmailTemplateSchema.partial();

export const sendEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(500),
  body: z.string().min(1).max(50000),
  templateId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  variables: z.record(z.string()).optional(),
});

export type CreateEmailTemplateInput = z.infer<typeof createEmailTemplateSchema>;
export type UpdateEmailTemplateInput = z.infer<typeof updateEmailTemplateSchema>;
export type SendEmailInput = z.infer<typeof sendEmailSchema>;
