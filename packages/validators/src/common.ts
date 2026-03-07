import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const cursorPaginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(15),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export const workspaceIdSchema = z.string().uuid();

export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");

export const searchSchema = z.object({
  q: z.string().min(1).max(255).optional(),
});
