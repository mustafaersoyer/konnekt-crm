import { z } from "zod";

export const fieldTypeEnum = z.enum(["text", "number", "date", "select", "multi_select", "boolean"]);

export const createCustomFieldSchema = z.object({
  name: z.string().min(1).max(100),
  fieldType: fieldTypeEnum,
  entityType: z.enum(["contact", "company", "deal", "ticket"]),
  options: z.array(z.string()).optional(),
  isRequired: z.boolean().default(false),
});

export const updateCustomFieldSchema = createCustomFieldSchema
  .partial()
  .omit({ entityType: true, fieldType: true });

export type CreateCustomFieldInput = z.infer<typeof createCustomFieldSchema>;
export type UpdateCustomFieldInput = z.infer<typeof updateCustomFieldSchema>;
