import { z } from "zod";
import { paginationSchema, searchSchema, sortOrderSchema } from "./common";

export const createContactSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  title: z.string().max(100).optional(),
  source: z.string().max(100).optional(),
  companyId: z.string().uuid().optional(),
  ownerId: z.string().uuid().optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
  customFields: z.record(z.unknown()).default({}),
});

export const updateContactSchema = createContactSchema.partial();

export const contactListQuerySchema = paginationSchema
  .merge(searchSchema)
  .extend({
    ownerId: z.string().uuid().optional(),
    companyId: z.string().uuid().optional(),
    tags: z.array(z.string()).optional(),
    sortBy: z
      .enum(["firstName", "lastName", "email", "createdAt", "updatedAt"])
      .default("createdAt"),
    sortOrder: sortOrderSchema,
  });

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type ContactListQuery = z.infer<typeof contactListQuerySchema>;
