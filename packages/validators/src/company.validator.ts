import { z } from "zod";
import { paginationSchema, searchSchema, sortOrderSchema } from "./common";

export const createCompanySchema = z.object({
  name: z.string().min(1).max(200),
  domain: z.string().max(255).optional(),
  industry: z.string().max(100).optional(),
  size: z
    .enum(["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"])
    .optional(),
  address: z.string().max(500).optional(),
  phone: z.string().max(50).optional(),
  ownerId: z.string().uuid().optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
  customFields: z.record(z.unknown()).default({}),
});

export const updateCompanySchema = createCompanySchema.partial();

export const companyListQuerySchema = paginationSchema
  .merge(searchSchema)
  .extend({
    ownerId: z.string().uuid().optional(),
    industry: z.string().optional(),
    sortBy: z
      .enum(["name", "industry", "createdAt", "updatedAt"])
      .default("createdAt"),
    sortOrder: sortOrderSchema,
  });

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type CompanyListQuery = z.infer<typeof companyListQuerySchema>;
